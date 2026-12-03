package ir.mhdolatabadi.atid.notification

import android.app.Notification
import android.app.NotificationManager
import android.content.Context
import android.view.View
import android.widget.FrameLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import ir.mhdolatabadi.atid.R
import ir.mhdolatabadi.atid.util.DateLabels
import ir.mhdolatabadi.atid.util.PrayerTimes
import org.junit.Assert.assertEquals
import java.util.Date
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [28], qualifiers = "fa-rIR-w360dp-h800dp")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class DailyNotificationHelperTest {
    private val context get() = RuntimeEnvironment.getApplication()

    @Test fun dailyNotificationHasACompactSummaryAndExpandedTimetable() {
        val times = PrayerTimes(
            fajr = "04:30", sunrise = "06:00", dhuhr = "12:00", asr = "15:30",
            sunset = "18:00", maghrib = "18:20", isha = "19:30"
        )
        DailyNotificationHelper.show(context, times)

        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val notification = shadowOf(manager).allNotifications.single()
        assertNull(notification.getLargeIcon())
        assertEquals(ContextCompat.getColor(context, R.color.brand_primary), notification.color)
        val dateLine = DateLabels.solar(Date())
        assertEquals(dateLine, notification.extras.getString(Notification.EXTRA_TITLE))
        assertEquals(
            context.getString(R.string.notification_summary_line, "۱۲:۰۰", "۱۸:۲۰"),
            notification.extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()
        )

        val expanded = notification.bigContentView.apply(context, FrameLayout(context))
        val date = expanded.findViewById<TextView>(R.id.daily_prayer_date)
        val timetable = date.parent as View
        val density = context.resources.displayMetrics.density
        // Allow for system decoration inside a notification on a 360dp screen.
        val width = (280 * density).toInt()
        timetable.measure(
            View.MeasureSpec.makeMeasureSpec(width, View.MeasureSpec.EXACTLY),
            View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED)
        )
        timetable.layout(0, 0, width, timetable.measuredHeight)
        assertEquals(View.LAYOUT_DIRECTION_RTL, timetable.layoutDirection)
        assertTrue("Expanded content was ${timetable.height / density}dp tall", timetable.height <= 200 * density)
        assertEquals(dateLine, date.text.toString())
        val expectedTimes = mapOf(
            R.id.daily_prayer_fajr to "۰۴:۳۰",
            R.id.daily_prayer_sunrise to "۰۶:۰۰",
            R.id.daily_prayer_dhuhr to "۱۲:۰۰",
            R.id.daily_prayer_asr to "۱۵:۳۰",
            R.id.daily_prayer_sunset to "۱۸:۰۰",
            R.id.daily_prayer_maghrib to "۱۸:۲۰",
            R.id.daily_prayer_isha to "۱۹:۳۰",
            R.id.daily_prayer_midnight to "۲۳:۱۵"
        )
        expectedTimes.forEach { (id, time) ->
            assertEquals(time, expanded.findViewById<TextView>(id).text.toString())
        }
        assertTrue(notification.flags and Notification.FLAG_ONGOING_EVENT != 0)
        assertNotNull(notification.contentIntent)
    }
}
