package ir.mhdolatabadi.atid.data

import ir.mhdolatabadi.atid.util.HijriDate
import ir.mhdolatabadi.atid.util.HijriDates
import java.util.Calendar
import java.util.Date
import java.util.TimeZone

private const val MILLIS_PER_DAY = 86_400_000L

private fun utcDay(year: Int, month: Int, day: Int): Long =
    Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
        clear()
        set(year, month - 1, day)
    }.timeInMillis

private data class LunarMonth(val year: Int, val month: Int, val start: Long)

// Mirrors web/src/data/officialLunarDates.ts. Source: Iran's published 1405 and 1406 calendars.
// 1405: https://www.avazehgostar.com/file/pdf/calendar_1405
// 1406: https://calendar.ut.ac.ir/ (تقویم سال ۱۴۰۶)
private val lunarMonths = listOf(
    LunarMonth(1447, 10, utcDay(2026, 3, 21)),
    LunarMonth(1447, 11, utcDay(2026, 4, 19)),
    LunarMonth(1447, 12, utcDay(2026, 5, 18)),
    LunarMonth(1448, 1, utcDay(2026, 6, 16)),
    LunarMonth(1448, 2, utcDay(2026, 7, 16)),
    LunarMonth(1448, 3, utcDay(2026, 8, 14)),
    LunarMonth(1448, 4, utcDay(2026, 9, 13)),
    LunarMonth(1448, 5, utcDay(2026, 10, 12)),
    LunarMonth(1448, 6, utcDay(2026, 11, 11)),
    LunarMonth(1448, 7, utcDay(2026, 12, 11)),
    LunarMonth(1448, 8, utcDay(2027, 1, 10)),
    LunarMonth(1448, 9, utcDay(2027, 2, 8)),
    LunarMonth(1448, 10, utcDay(2027, 3, 10)),
    LunarMonth(1448, 11, utcDay(2027, 4, 8)),
    LunarMonth(1448, 12, utcDay(2027, 5, 8)),
    LunarMonth(1449, 1, utcDay(2027, 6, 6)),
    LunarMonth(1449, 2, utcDay(2027, 7, 6)),
    LunarMonth(1449, 3, utcDay(2027, 8, 4)),
    LunarMonth(1449, 4, utcDay(2027, 9, 2)),
    LunarMonth(1449, 5, utcDay(2027, 10, 2)),
    LunarMonth(1449, 6, utcDay(2027, 10, 31)),
    LunarMonth(1449, 7, utcDay(2027, 11, 30)),
    LunarMonth(1449, 8, utcDay(2027, 12, 30)),
    LunarMonth(1449, 9, utcDay(2028, 1, 28)),
    LunarMonth(1449, 10, utcDay(2028, 2, 27)),
)

private val nowruzEve = utcDay(2026, 3, 20)
private val endOfOfficialDates = utcDay(2028, 3, 20)

private fun officialLunarDate(date: Date): HijriDate? {
    val local = Calendar.getInstance().apply { time = date }
    val civilDay = utcDay(local.get(Calendar.YEAR), local.get(Calendar.MONTH) + 1, local.get(Calendar.DAY_OF_MONTH))
    if (civilDay >= endOfOfficialDates) return null
    // The official calendar also states the lunar date of Nowruz eve.
    if (civilDay == nowruzEve) return HijriDate(1447, 9, 30)
    val month = lunarMonths.lastOrNull { it.start <= civilDay } ?: return null
    return HijriDate(month.year, month.month, 1 + ((civilDay - month.start) / MILLIS_PER_DAY).toInt())
}

internal fun calendarLunarDate(date: Date, fallback: (Date) -> HijriDate = HijriDates::of): HijriDate =
    officialLunarDate(date) ?: fallback(date)
