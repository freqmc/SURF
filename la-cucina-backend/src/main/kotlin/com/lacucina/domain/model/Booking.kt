package com.lacucina.domain.model
import com.lacucina.domain.enums.BookingStatus
import com.lacucina.domain.enums.EquipmentType
import kotlinx.datetime.Instant
data class Booking(val id: String, val userId: String, val classId: String,
    val status: BookingStatus = BookingStatus.PENDING_CONFIRMATION, val equipment: EquipmentType,
    val permanentAllergies: String = "", val tempAllergies: String = "", val totalPrice: Int,
    val cancellationReason: String? = null, val chefRating: Int? = null, val classRating: Int? = null,
    val ratingComment: String? = null, val createdAt: Instant = Instant.fromEpochMilliseconds(System.currentTimeMillis()),
    val updatedAt: Instant = Instant.fromEpochMilliseconds(System.currentTimeMillis()))
