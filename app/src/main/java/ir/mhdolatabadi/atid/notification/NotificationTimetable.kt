package ir.mhdolatabadi.atid.notification

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.os.Build
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.RemoteViews
import android.widget.TextView
import androidx.core.content.ContextCompat
import androidx.core.graphics.ColorUtils
import ir.mhdolatabadi.atid.R
import ir.mhdolatabadi.atid.util.PersianDateUtils
import kotlin.math.roundToInt

internal object NotificationTimetable {
    fun expanded(context: Context, date: String, city: String, row: OfficialPrayerTables.Row): RemoteViews {
        val source = context.getString(R.string.notification_official_source, city)
        val times = listOf(
            Triple(R.id.daily_prayer_fajr, R.string.label_fajr, PersianDateUtils.toPersianDigits(row.fajr)),
            Triple(R.id.daily_prayer_sunrise, R.string.label_sunrise, PersianDateUtils.toPersianDigits(row.sunrise)),
            Triple(R.id.daily_prayer_dhuhr, R.string.label_dhuhr, PersianDateUtils.toPersianDigits(row.dhuhr)),
            Triple(R.id.daily_prayer_sunset, R.string.label_sunset, PersianDateUtils.toPersianDigits(row.sunset)),
            Triple(R.id.daily_prayer_maghrib, R.string.label_maghrib, PersianDateUtils.toPersianDigits(row.maghrib)),
            Triple(R.id.daily_prayer_midnight, R.string.label_shari_midnight, PersianDateUtils.toPersianDigits(row.midnight))
        )
        val native = RemoteViews(context.packageName, R.layout.notification_daily_prayers).apply {
            setTextViewText(R.id.daily_prayer_date, date)
            setTextViewText(R.id.daily_prayer_source, source)
            times.forEach { (id, _, time) -> setTextViewText(id, time) }
        }
        // SystemUI inflates another app's RemoteViews with a restricted Context, which cannot
        // load font resources into TextView. Render the same layout in the app before parceling.
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return native
        val image = try {
            render(context, native.apply(context, FrameLayout(context)))
        } catch (_: RuntimeException) {
            null
        } ?: return native
        val description = buildList {
            add(date)
            times.forEach { (_, label, time) ->
                add("${context.getString(label)}، $time")
            }
            add(source)
        }.joinToString("\n")
        return RemoteViews(context.packageName, R.layout.notification_daily_prayers_image).apply {
            setImageViewBitmap(R.id.daily_prayer_image, image)
            setContentDescription(R.id.daily_prayer_image, description)
        }
    }

    private fun render(context: Context, timetable: View): Bitmap? {
        val resources = context.resources
        val metrics = resources.displayMetrics
        val inset = (8 * metrics.density).roundToInt()
        val widthDp = (resources.configuration.screenWidthDp - 80).coerceIn(200, 320)
        val width = (widthDp * metrics.density).roundToInt()
        val foreground = ContextCompat.getColor(context, R.color.widget_text)
        val source = ContextCompat.getColor(context, R.color.widget_muted)
        for (text in timetable.textViews()) {
            text.setTextColor(if (text.id == R.id.daily_prayer_source) source else foreground)
        }
        timetable.measure(
            View.MeasureSpec.makeMeasureSpec(width - 2 * inset, View.MeasureSpec.EXACTLY),
            View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED)
        )
        val height = timetable.measuredHeight + 2 * inset
        // Keep the native, wrapping layout when magnified text needs more room than the image.
        if (height > 240 * metrics.density) return null
        timetable.layout(0, 0, timetable.measuredWidth, timetable.measuredHeight)

        // Cap raster density to keep the bitmap small on high-density phones.
        val scale = minOf(1f, 2f / metrics.density, 600f / width, 420f / height)
        return Bitmap.createBitmap((width * scale).roundToInt(), (height * scale).roundToInt(), Bitmap.Config.ARGB_8888).apply {
            density = (metrics.densityDpi * scale).roundToInt()
            val canvas = Canvas(this)
            canvas.scale(scale, scale)
            val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = ColorUtils.setAlphaComponent(ContextCompat.getColor(context, R.color.widget_background), 255)
            }
            canvas.drawRoundRect(0f, 0f, width.toFloat(), height.toFloat(), inset.toFloat(), inset.toFloat(), paint)
            canvas.translate(inset.toFloat(), inset.toFloat())
            timetable.draw(canvas)
        }
    }

    private fun View.textViews(): Sequence<TextView> = when (this) {
        is TextView -> sequenceOf(this)
        is ViewGroup -> (0 until childCount).asSequence().flatMap { getChildAt(it).textViews() }
        else -> emptySequence()
    }
}
