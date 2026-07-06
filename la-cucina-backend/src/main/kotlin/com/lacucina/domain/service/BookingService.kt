package com.lacucina.domain.service

import com.lacucina.data.dto.BookingDto
import com.lacucina.data.dto.CreateBookingRequest
import com.lacucina.data.dto.RateBookingRequest
import com.lacucina.domain.enums.BookingStatus
import com.lacucina.domain.model.Booking
import com.lacucina.domain.model.User
import com.lacucina.domain.repository.BookingRepository
import com.lacucina.domain.repository.ClassRepository
import com.lacucina.domain.repository.UserRepository
import kotlinx.datetime.Clock
import java.util.UUID

class BookingService(
    private val bookingRepository: BookingRepository,
    private val classRepository: ClassRepository,
    private val userRepository: UserRepository
) {
    suspend fun createBooking(userId: String, request: CreateBookingRequest): BookingDto {
        val cls = classRepository.findById(request.classId)
            ?: throw NoSuchElementException("Класс не найден")

        if (cls.freeSeats <= 0) {
            throw IllegalStateException("Свободных мест нет")
        }

        val user = userRepository.findById(userId)
            ?: throw NoSuchElementException("Пользователь не найден")

        val totalPrice = cls.price + if (request.equipment.name == "RENT") cls.rentPrice else 0

        val booking = Booking(
            id = UUID.randomUUID().toString(),
            userId = userId,
            classId = request.classId,
            equipment = request.equipment,
            permanentAllergies = user.allergies,
            tempAllergies = request.tempAllergies,
            totalPrice = totalPrice
        )

        classRepository.decrementFreeSeats(cls.id)
        val created = bookingRepository.create(booking)
        return created.toDto()
    }

    suspend fun getUserBookings(userId: String): List<BookingDto> =
        bookingRepository.findByUserId(userId).map { it.toDto() }

    suspend fun cancelBooking(userId: String, bookingId: String): BookingDto {
        val booking = bookingRepository.findById(bookingId)
            ?: throw NoSuchElementException("Бронь не найдена")
        if (booking.userId != userId) throw SecurityException("Нет доступа")
        if (booking.status != BookingStatus.PENDING_CONFIRMATION &&
            booking.status != BookingStatus.CONFIRMED) {
            throw IllegalStateException("Бронь нельзя отменить")
        }

        classRepository.incrementFreeSeats(booking.classId)
        val updated = bookingRepository.update(
            booking.copy(status = BookingStatus.CANCELLED_BY_CLIENT)
        )
        return updated.toDto()
    }

    suspend fun rateBooking(
        userId: String, bookingId: String, request: RateBookingRequest
    ): BookingDto {
        val booking = bookingRepository.findById(bookingId)
            ?: throw NoSuchElementException("Бронь не найдена")
        if (booking.userId != userId) throw SecurityException("Нет доступа")
        if (booking.status != BookingStatus.COMPLETED) {
            throw IllegalStateException("Класс ещё не завершён")
        }
        if (booking.chefRating != null) {
            throw IllegalStateException("Вы уже оставили отзыв")
        }

        val updated = bookingRepository.update(
            booking.copy(
                chefRating = request.chefRating,
                classRating = request.classRating,
                ratingComment = request.comment
            )
        )
        return updated.toDto()
    }

    private fun Booking.toDto() = BookingDto(
        id = id, classId = classId, status = status, equipment = equipment,
        permanentAllergies = permanentAllergies, tempAllergies = tempAllergies,
        totalPrice = totalPrice, cancellationReason = cancellationReason,
        chefRating = chefRating, classRating = classRating,
        ratingComment = ratingComment, createdAt = createdAt.toString()
    )
}
