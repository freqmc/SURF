package com.lacucina.domain.repository

import com.lacucina.domain.enums.BookingStatus
import com.lacucina.domain.model.Booking

interface BookingRepository {
    suspend fun findById(id: String): Booking?
    suspend fun findByUserId(userId: String): List<Booking>
    suspend fun findByUserIdAndStatus(userId: String, status: BookingStatus): List<Booking>
    suspend fun create(booking: Booking): Booking
    suspend fun update(booking: Booking): Booking
    suspend fun delete(id: String): Boolean
}
