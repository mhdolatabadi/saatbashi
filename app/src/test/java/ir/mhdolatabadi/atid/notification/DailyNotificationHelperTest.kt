package ir.mhdolatabadi.atid.notification

import android.app.Notification
import android.app.NotificationManager
import android.content.Context
import android.graphics.drawable.BitmapDrawable
import android.os.Parcel
import android.widget.FrameLayout
import android.widget.ImageView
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

        val parcel = Parcel.obtain()
        val remote = try {
            notification.writeToParcel(parcel, 0)
            parcel.setDataPosition(0)
            Notification.CREATOR.createFromParcel(parcel)
        } finally {
            parcel.recycle()
        }
        // Like SystemUI, inflate from a different package with a restricted context.
        val host = context.createPackageContext("android", Context.CONTEXT_RESTRICTED)
        assertEquals(R.layout.notification_daily_prayers_image, remote.bigContentView.layoutId)
        val expanded = remote.bigContentView.apply(host, FrameLayout(host))
        val image = expanded.findViewById<ImageView>(R.id.daily_prayer_image)
        val bitmap = (image.drawable as BitmapDrawable).bitmap
        assertTrue(bitmap.width in 1..600)
        assertTrue(bitmap.height in 1..420)
        val accessible = image.contentDescription.toString().lines()
        assertEquals(
            listOf(
                dateLine, "اذان صبح، ۰۵:۲۸", "طلوع آفتاب، ۰۶:۵۷", "اذان ظهر، ۱۱:۵۴",
                "غروب آفتاب، ۱۶:۵۱", "اذان مغرب، ۱۷:۱۱", "نیمه‌شب شرعی، ۲۳:۱۰",
                context.getString(R.string.notification_official_source, "تهران")
            ),
            accessible
        )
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
