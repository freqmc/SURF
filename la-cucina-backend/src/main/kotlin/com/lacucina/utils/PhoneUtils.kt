package com.lacucina.utils

object PhoneUtils {
    /**
     * Нормализует телефон, оставляя только цифры и плюс в начале.
     * Примеры:
     *   "+7 (999) 123-45-67" → "+79991234567"
     *   "8 (999) 123-45-67" → "+79991234567"
     *   "+79991234567" → "+79991234567"
     */
    fun normalize(phone: String): String {
        // Убираем все кроме цифр и плюса
        val cleaned = phone.replace(Regex("[^\\d+]"), "")
        
        // Если начинается с 8, заменяем на +7
        return when {
            cleaned.startsWith("8") && cleaned.length == 11 -> "+7" + cleaned.substring(1)
            cleaned.startsWith("+7") -> cleaned
            cleaned.startsWith("7") && cleaned.length == 11 -> "+" + cleaned
            else -> cleaned
        }
    }
}
