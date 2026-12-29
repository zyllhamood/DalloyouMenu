from django.db import models
from django.utils.text import slugify


class Task(models.Model):
    class Kind(models.TextChoices):
        ONCE = 'ONCE', 'One time'
        DAILY = 'DAILY', 'Daily'

    title = models.CharField(max_length=500)
    kind = models.CharField(max_length=5, choices=Kind.choices, default=Kind.ONCE)
    order = models.PositiveIntegerField(default=0)
    # Daily tasks keep just their last completion, never a row per missed day.
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return self.title


class Category(models.Model):
    name_en = models.CharField(max_length=100)
    name_ar = models.CharField(max_length=100)
    slug = models.SlugField(unique=True, blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return self.name_en

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name_en)
        super().save(*args, **kwargs)

class Product(models.Model):
    SIZE_MODE_CHOICES = (
        ('SIZE', 'Size'),
        ('WEIGHT', 'Weight'),
    )
    SIZE_CHOICES = (
        ('SMALL', 'Small'),
        ('MEDIUM', 'Medium'),
        ('LARGE', 'Large'),
    )

    name_en = models.CharField(max_length=200)
    name_ar = models.CharField(max_length=200)
    description_en = models.TextField(blank=True)
    description_ar = models.TextField(blank=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products')
    styled_image = models.ImageField(upload_to='products/styled/')
    display_image = models.ImageField(upload_to='products/display/', blank=True)
    size_mode = models.CharField(max_length=20, choices=SIZE_MODE_CHOICES, default='SIZE')
    size = models.CharField(max_length=20, choices=SIZE_CHOICES, default='LARGE', blank=True, null=True)
    weight_label = models.CharField(max_length=80, blank=True)
    base_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    # Sale price. Empty (or zero) means the product is not discounted; when set
    # it must be below base_price and becomes the price customers pay.
    discount_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    is_new = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False)
    is_available = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', '-created_at']

    def __str__(self):
        measurement = self.weight_label if self.size_mode == 'WEIGHT' else self.size
        return f"{self.name_en} - {measurement}" if measurement else self.name_en


class Visit(models.Model):
    DEVICE_CHOICES = (
        ('desktop', 'Desktop'),
        ('mobile', 'Mobile'),
        ('tablet', 'Tablet'),
        ('other', 'Other'),
    )

    visitor_id = models.CharField(max_length=80, db_index=True)
    path = models.CharField(max_length=500)
    referrer = models.URLField(blank=True)
    device_type = models.CharField(max_length=20, choices=DEVICE_CHOICES, default='other', db_index=True)
    user_agent = models.TextField(blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['created_at', 'device_type'], name='api_visit_created_5bb86d_idx'),
            models.Index(fields=['visitor_id', 'created_at'], name='api_visit_visitor_598020_idx'),
        ]

    def __str__(self):
        return f"{self.device_type} · {self.path}"


# ─── iPad menu (dalloyou.com/ipad) ──────────────────────────────────────────
# The in-store tablets show their own selection and order of the catalogue.
# An item normally points at a website Product, which stays the single source
# of truth for its name, price and availability; the iPad only adds what is
# specific to the tablets (its own grouping, order, English name and photos).
# An item without a product is tablet-only and carries its own name and price.


class IpadCategory(models.Model):
    name_ar = models.CharField(max_length=100)
    name_en = models.CharField(max_length=100, blank=True)
    order = models.PositiveIntegerField(default=0)
    is_visible = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return self.name_ar


class IpadItem(models.Model):
    category = models.ForeignKey(IpadCategory, on_delete=models.CASCADE, related_name='items')
    # Deleting the website product removes it from the tablets too.
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, null=True, blank=True, related_name='ipad_items'
    )
    # Only used when there is no product.
    name_ar = models.CharField(max_length=200, blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    name_en = models.CharField(max_length=200, blank=True)
    # Shown above the price on the detail screen ("البوكس", "24 قطعة").
    # Empty means the product's own size or weight.
    size_label = models.CharField(max_length=80, blank=True)
    # Empty means the product's website photo.
    image = models.ImageField(upload_to='ipad/items/', blank=True)
    detail_image = models.ImageField(upload_to='ipad/details/', blank=True)
    order = models.PositiveIntegerField(default=0)
    is_visible = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return self.name_ar or (self.product.name_ar if self.product_id else f'iPad item {self.pk}')


class IpadGalleryImage(models.Model):
    """A photo on the tablets' «تصميمات خاصة» page (shown in random order)."""
    image = models.ImageField(upload_to='ipad/gallery/')
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', 'id']


class IpadSettings(models.Model):
    """A single row (pk=1); read it with ``IpadSettings.load()``."""
    idle_seconds = models.PositiveIntegerField(default=60)
    location = models.CharField(max_length=120, blank=True)
    currency = models.CharField(max_length=20, default='ر.س')
    gallery_title_ar = models.CharField(max_length=100, default='تصميمات خاصة')
    gallery_title_en = models.CharField(max_length=100, blank=True, default='Custom Designs')
    gallery_visible = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'iPad settings'

    @classmethod
    def load(cls):
        settings, _ = cls.objects.get_or_create(pk=1)
        return settings


class Tray(models.Model):
    """A photo in the website's «صواني المناسبات» gallery (/trays)."""
    image = models.ImageField(upload_to='trays/')
    order = models.PositiveIntegerField(default=0)
    is_visible = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return f'Tray {self.pk}'
