package ir.mhdolatabadi.atid.notification

import android.content.Context
import ir.mhdolatabadi.atid.data.City
import ir.mhdolatabadi.atid.util.PersianDate
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

/** Published city tables are cached by city and year. Only validated rows can be displayed. */
internal object OfficialPrayerTables {
    private const val FEED = "https://raw.githubusercontent.com/mhdolatabadi/saatbashi/official-prayer-data"
    private val clock = Regex("(?:[01][0-9]|2[0-3]):[0-5][0-9]")

    data class Row(
        val fajr: String,
        val sunrise: String,
        val dhuhr: String,
        val sunset: String,
        val maghrib: String,
        val midnight: String
    )

    fun cached(context: Context, city: City, date: PersianDate): Row? =
        preferences(context).getString(key(city, date), null)?.let { decode(it, city.slug, date) }

    fun sync(context: Context, city: City, date: PersianDate): Row? {
        val prefs = preferences(context)
        val key = key(city, date)
        val syncedKey = "$key-synced"
        val day = date.month * 100 + date.day
        val existing = cached(context, city, date)
        if (existing != null && prefs.getInt(syncedKey, 0) == day) return existing
        val downloaded = runCatching {
            val connection = URL("$FEED/${date.year}/${city.slug}.json").openConnection() as HttpURLConnection
            try {
                connection.connectTimeout = 3000
                connection.readTimeout = 3000
                connection.setRequestProperty("Cache-Control", "no-cache")
                connection.inputStream.bufferedReader().use { reader ->
                    val buffer = CharArray(32_768)
                    var length = 0
                    while (length < buffer.size) {
                        val count = reader.read(buffer, length, buffer.size - length)
                        if (count < 0) break
                        length += count
                    }
                    require(length < buffer.size)
                    String(buffer, 0, length)
                }
            } finally { connection.disconnect() }
        }.getOrNull() ?: return existing
        val row = decode(downloaded, city.slug, date) ?: return existing
        prefs.edit().putString(key, downloaded).putInt(syncedKey, day).apply()
        return row
    }

    internal fun decode(json: String, slug: String, date: PersianDate): Row? = runCatching {
        val table = JSONObject(json)
        require(table.getString("city") == slug && table.getInt("year") == date.year)
        require(table.getString("source").startsWith("https://calendar.ut.ac.ir/"))
        val row = table.getJSONArray("months").getJSONArray(date.month - 1).getJSONArray(date.day - 1)
        require(row.length() == 6)
        val values = (0 until row.length()).map(row::getString)
        require(values.all(clock::matches))
        require(values.take(5).zipWithNext().all { (first, next) -> first < next })
        Row(values[0], values[1], values[2], values[3], values[4], values[5])
    }.getOrNull()

    private fun preferences(context: Context) = context.getSharedPreferences("official_prayer_tables", Context.MODE_PRIVATE)

    private fun key(city: City, date: PersianDate) = "${city.slug}-${date.year}"
}
