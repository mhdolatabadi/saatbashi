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

// Mirrors web/src/data/officialLunarDates.ts. Source: Iran's published 1405 calendar.
// https://www.avazehgostar.com/file/pdf/calendar_1405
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
)

private val nowruzEve = utcDay(2026, 3, 20)
private val endOf1405 = utcDay(2027, 3, 21)

private fun officialLunarDate(date: Date): HijriDate? {
    val local = Calendar.getInstance().apply { time = date }
    val civilDay = utcDay(local.get(Calendar.YEAR), local.get(Calendar.MONTH) + 1, local.get(Calendar.DAY_OF_MONTH))
    if (civilDay >= endOf1405) return null
    // The official calendar also states the lunar date of Nowruz eve.
    if (civilDay == nowruzEve) return HijriDate(1447, 9, 30)
    val month = lunarMonths.lastOrNull { it.start <= civilDay } ?: return null
    return HijriDate(month.year, month.month, 1 + ((civilDay - month.start) / MILLIS_PER_DAY).toInt())
}

internal fun calendarLunarDate(date: Date, fallback: (Date) -> HijriDate = HijriDates::of): HijriDate =
    officialLunarDate(date) ?: fallback(date)
