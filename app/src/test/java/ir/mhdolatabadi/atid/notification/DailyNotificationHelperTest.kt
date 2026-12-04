package ir.mhdolatabadi.atid.notification

import android.app.Notification
import android.app.NotificationManager
import android.content.Context
import android.view.View
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import ir.mhdolatabadi.atid.R
import ir.mhdolatabadi.atid.util.DateLabels
import ir.mhdolatabadi.atid.util.PersianDateUtils
import org.junit.Assert.assertEquals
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
        val date = PersianDateUtils.fromDate(PersianDateUtils.toGregorianDate(1405, 9, 12))
        val times = OfficialPrayerTables.Row(
            fajr = "05:28", sunrise = "06:57", dhuhr = "11:54",
            sunset = "16:51", maghrib = "17:11", midnight = "23:10"
        )
        DailyNotificationHelper.show(context, date, "تهران", times)

        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val notification = shadowOf(manager).allNotifications.single()
        assertNull(notification.getLargeIcon())
        assertEquals(ContextCompat.getColor(context, R.color.brand_primary), notification.color)
        val dateLine = DateLabels.solar(date)
        assertEquals(dateLine, notification.extras.getString(Notification.EXTRA_TITLE))
        assertEquals(
            context.getString(R.string.notification_summary_line, "۱۱:۵۴", "۱۷:۱۱"),
            notification.extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()
        )

        val expanded = notification.bigContentView.apply(context, FrameLayout(context))
        val dateView = expanded.findViewById<TextView>(R.id.daily_prayer_date)
        val timetable = dateView.parent as View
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
        assertEquals(dateLine, dateView.text.toString())
        assertEquals(context.resources.getFont(R.font.vazirmatn_bold), dateView.typeface)
        val source = expanded.findViewById<TextView>(R.id.daily_prayer_source)
        assertEquals(context.resources.getFont(R.font.vazirmatn_regular), source.typeface)
        assertEquals(
            context.getString(R.string.notification_official_source, "تهران"),
            source.text.toString()
        )
        val expectedTimes = mapOf(
            R.id.daily_prayer_fajr to "۰۵:۲۸",
            R.id.daily_prayer_sunrise to "۰۶:۵۷",
            R.id.daily_prayer_dhuhr to "۱۱:۵۴",
            R.id.daily_prayer_sunset to "۱۶:۵۱",
            R.id.daily_prayer_maghrib to "۱۷:۱۱",
            R.id.daily_prayer_midnight to "۲۳:۱۰"
        )
        expectedTimes.forEach { (id, time) ->
            val timeView = expanded.findViewById<TextView>(id)
            assertEquals(time, timeView.text.toString())
            assertEquals(context.resources.getFont(R.font.vazirmatn_semibold), timeView.typeface)
            val label = (timeView.parent as LinearLayout).getChildAt(0) as TextView
            assertEquals(context.resources.getFont(R.font.vazirmatn_regular), label.typeface)
            assertEquals(1, timeView.lineCount)
            assertTrue("Clock was clipped: $time", timeView.paint.measureText(time) <= timeView.width)
        }
        assertTrue(notification.flags and Notification.FLAG_ONGOING_EVENT != 0)
        assertNotNull(notification.contentIntent)
    }

    @Test fun missingOfficialTableDoesNotShowEstimatedTimes() {
        DailyNotificationHelper.show(context, PersianDateUtils.today(), "تهران", null)
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val notification = shadowOf(manager).allNotifications.single()
        assertNull(notification.bigContentView)
        assertEquals(
            context.getString(R.string.notification_official_times_unavailable, "تهران"),
            notification.extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()
        )
    }

    @Test fun feedRowsMustMatchTheSelectedCityAndDate() {
        val date = PersianDateUtils.fromDate(PersianDateUtils.toGregorianDate(1405, 1, 1))
        val json = """{"city":"tehran","year":1405,"source":"https://calendar.ut.ac.ir/official.pdf",
            "months":[[["04:43","06:07","12:12","18:17","18:35","23:29"]]]}"""
        assertEquals("23:29", OfficialPrayerTables.decode(json, "tehran", date)?.midnight)
        assertNull(OfficialPrayerTables.decode(json, "mashhad", date))
        assertNull(OfficialPrayerTables.decode(json, "tehran", date.copy(day = 2)))
        assertNull(OfficialPrayerTables.decode(json, "tehran", date.copy(year = 1406)))
    }
}
