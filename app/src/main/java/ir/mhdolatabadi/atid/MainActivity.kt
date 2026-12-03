package ir.mhdolatabadi.atid

import android.Manifest
import android.content.Context
import android.content.res.Configuration
import android.os.Build
import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import ir.mhdolatabadi.atid.notification.EventReminderScheduler
import ir.mhdolatabadi.atid.notification.DailyNotificationHelper
import ir.mhdolatabadi.atid.notification.PrayerAlertScheduler
import ir.mhdolatabadi.atid.ui.AtidApp
import ir.mhdolatabadi.atid.ui.theme.AtidTheme
import java.util.Locale

class MainActivity : AppCompatActivity() {

    private val requestNotificationPermission = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) {
        postDailyNotification()
    }

    // The whole app is Persian-only content, so force RTL layout regardless of the device's
    // system language -- otherwise a device set to English renders everything mirrored (button
    // order, icon placement) since layout direction normally follows the system locale, not the
    // text content.
    override fun attachBaseContext(newBase: Context) {
        val locale = Locale("fa")
        val configuration = Configuration(newBase.resources.configuration)
        configuration.setLocale(locale)
        super.attachBaseContext(newBase.createConfigurationContext(configuration))
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Draw behind the system bars so the sky fills the whole screen; screens pad for the insets.
        WindowCompat.setDecorFitsSystemWindows(window, false)

        setContent {
            AtidTheme {
                AtidApp()
            }
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            requestNotificationPermission.launch(Manifest.permission.POST_NOTIFICATIONS)
        } else {
            postDailyNotification()
        }
    }

    override fun onResume() {
        super.onResume()
        lifecycleScope.launch(Dispatchers.IO) {
            EventReminderScheduler.restore(applicationContext)
            PrayerAlertScheduler.reschedule(applicationContext)
        }
    }

    private fun postDailyNotification() {
        DailyNotificationHelper.enqueue(this)
    }
}
