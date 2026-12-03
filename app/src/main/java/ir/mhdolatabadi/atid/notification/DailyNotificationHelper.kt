package ir.mhdolatabadi.atid.notification

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.widget.RemoteViews
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import ir.mhdolatabadi.atid.MainActivity
import ir.mhdolatabadi.atid.R
import ir.mhdolatabadi.atid.util.DateLabels
import ir.mhdolatabadi.atid.util.PersianDateUtils
import ir.mhdolatabadi.atid.util.LocationUtils
import ir.mhdolatabadi.atid.util.PersianDate
import java.util.Date
import java.util.concurrent.Executors

/**
 * Posts (and keeps up to date) an ongoing status-bar notification showing today's Jalali date
 * and shar'i prayer times, so they're visible without opening the app.
 */
object DailyNotificationHelper {

    private const val CHANNEL_ID = "daily_prayer_times"
    private const val NOTIFICATION_ID = 1001

    private val executor = Executors.newSingleThreadExecutor()

    fun enqueue(context: Context) {
        val app = context.applicationContext
        executor.execute { refresh(app) }
    }

    @Synchronized
    fun refresh(context: Context) {
        if (!canPost(context)) return
        val place = LocationUtils.resolve(context)
        val date = PersianDateUtils.fromDate(Date(), PrayerAlertScheduler.zoneFor(place))
        val city = place.city
        val cached = city?.let { OfficialPrayerTables.cached(context, it, date) }
        show(context, date, city?.name, cached)
        val updated = city?.let { OfficialPrayerTables.sync(context, it, date) }
        val currentPlace = LocationUtils.resolve(context)
        if (updated != null && updated != cached && currentPlace.city == city &&
            PersianDateUtils.fromDate(Date(), PrayerAlertScheduler.zoneFor(currentPlace)) == date
        ) {
            show(context, date, city?.name, updated)
        }
    }

    private fun canPost(context: Context) =
        Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) ==
            PackageManager.PERMISSION_GRANTED

    internal fun show(context: Context, date: PersianDate, city: String?, times: OfficialPrayerTables.Row?) {
        if (!canPost(context)) return
        ensureChannel(context)

        val dateLine = DateLabels.solar(date)
        val summaryLine = when {
            times != null -> context.getString(
                R.string.notification_summary_line,
                PersianDateUtils.toPersianDigits(times.dhuhr),
                PersianDateUtils.toPersianDigits(times.maghrib)
            )
            city == null -> context.getString(R.string.notification_choose_official_city)
            else -> context.getString(R.string.notification_official_times_unavailable, city)
        }

        val expanded = times?.let { row ->
            RemoteViews(context.packageName, R.layout.notification_daily_prayers).apply {
                setTextViewText(R.id.daily_prayer_date, dateLine)
                setTextViewText(R.id.daily_prayer_source, context.getString(R.string.notification_official_source, city.orEmpty()))
                setTextViewText(R.id.daily_prayer_fajr, PersianDateUtils.toPersianDigits(row.fajr))
                setTextViewText(R.id.daily_prayer_sunrise, PersianDateUtils.toPersianDigits(row.sunrise))
                setTextViewText(R.id.daily_prayer_dhuhr, PersianDateUtils.toPersianDigits(row.dhuhr))
                setTextViewText(R.id.daily_prayer_sunset, PersianDateUtils.toPersianDigits(row.sunset))
                setTextViewText(R.id.daily_prayer_maghrib, PersianDateUtils.toPersianDigits(row.maghrib))
                setTextViewText(R.id.daily_prayer_midnight, PersianDateUtils.toPersianDigits(row.midnight))
            }
        }

        val contentIntent = PendingIntent.getActivity(
            context,
            0,
            Intent(context, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification)
            .setColor(ContextCompat.getColor(context, R.color.brand_primary))
            .setContentTitle(dateLine)
            .setContentText(summaryLine)
            .apply {
                if (expanded != null) {
                    setStyle(NotificationCompat.DecoratedCustomViewStyle())
                    setCustomBigContentView(expanded)
                }
            }
            .setShowWhen(false)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_STATUS)
            .setContentIntent(contentIntent)
            .build()

        try {
            NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, notification)
        } catch (_: SecurityException) { /* Notification permission may have changed. */ }
    }

    private fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = context.getSystemService(NotificationManager::class.java) ?: return
        if (manager.getNotificationChannel(CHANNEL_ID) != null) return

        val channel = NotificationChannel(
            CHANNEL_ID,
            context.getString(R.string.notification_channel_name),
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = context.getString(R.string.notification_channel_description)
            setShowBadge(false)
        }
        manager.createNotificationChannel(channel)
    }
}
