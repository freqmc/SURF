package com.lacucina.data.datasource

import org.jetbrains.exposed.sql.Op
import com.lacucina.domain.enums.BookingStatus
import com.lacucina.domain.enums.EquipmentType
import com.lacucina.domain.model.Booking
import com.lacucina.domain.repository.BookingRepository
import kotlinx.datetime.Instant as KotlinInstant
import org.jetbrains.exposed.sql.*
import org.jetbrains.exposed.sql.transactions.transaction
import java.time.Instant as JavaInstant

class BookingRepositoryImpl : BookingRepository {

    override suspend fun findById(id: String): Booking? = transaction {
        BookingsTable.selectAll().where { BookingsTable.id eq id }
            .map { it.toModel() }.singleOrNull()
    }

    override suspend fun findByUserId(userId: String): List<Booking> = transaction {
        BookingsTable.selectAll().where { BookingsTable.userId eq userId }
            .orderBy(BookingsTable.createdAt, SortOrder.DESC)
            .map { it.toModel() }
    }

    override suspend fun findByUserIdAndStatus(userId: String, status: BookingStatus): List<Booking> = transaction {
        BookingsTable.selectAll().where {
            (BookingsTable.userId eq userId) and (BookingsTable.status eq status.name)
        }.orderBy(BookingsTable.createdAt, SortOrder.DESC)
            .map { it.toModel() }
    }

    override suspend fun create(booking: Booking): Booking = transaction {
        BookingsTable.insert {
            it[id] = booking.id
            it[userId] = booking.userId
            it[classId] = booking.classId
            it[status] = booking.status.name
            it[equipment] = booking.equipment.name
            it[permanentAllergies] = booking.permanentAllergies
            it[tempAllergies] = booking.tempAllergies
            it[totalPrice] = booking.totalPrice
            it[cancellationReason] = booking.cancellationReason
            it[chefRating] = booking.chefRating
            it[classRating] = booking.classRating
            it[ratingComment] = booking.ratingComment
            it[createdAt] = JavaInstant.ofEpochMilli(booking.createdAt.toEpochMilliseconds())
            it[updatedAt] = JavaInstant.ofEpochMilli(booking.updatedAt.toEpochMilliseconds())
        }
        booking
    }

    override suspend fun update(booking: Booking): Booking = transaction {
        BookingsTable.update({ Op.build { BookingsTable.id eq booking.id } }) {
            it[status] = booking.status.name
            it[equipment] = booking.equipment.name
            it[permanentAllergies] = booking.permanentAllergies
            it[tempAllergies] = booking.tempAllergies
            it[totalPrice] = booking.totalPrice
            it[cancellationReason] = booking.cancellationReason
            it[chefRating] = booking.chefRating
            it[classRating] = booking.classRating
            it[ratingComment] = booking.ratingComment
            it[updatedAt] = JavaInstant.now()
        }
        booking
    }
    override suspend fun delete(id: String): Boolean = transaction {
        BookingsTable.deleteWhere { Op.build { BookingsTable.id eq id } } > 0
    }

    private fun ResultRow.toModel() = Booking(
        id = this[BookingsTable.id],
        userId = this[BookingsTable.userId],
        classId = this[BookingsTable.classId],
        status = BookingStatus.valueOf(this[BookingsTable.status]),
        equipment = EquipmentType.valueOf(this[BookingsTable.equipment]),
        permanentAllergies = this[BookingsTable.permanentAllergies],
        tempAllergies = this[BookingsTable.tempAllergies],
        totalPrice = this[BookingsTable.totalPrice],
        cancellationReason = this[BookingsTable.cancellationReason],
        chefRating = this[BookingsTable.chefRating],
        classRating = this[BookingsTable.classRating],
        ratingComment = this[BookingsTable.ratingComment],
        createdAt = KotlinInstant.fromEpochMilliseconds(this[BookingsTable.createdAt].toEpochMilli()),
        updatedAt = KotlinInstant.fromEpochMilliseconds(this[BookingsTable.updatedAt].toEpochMilli())
    )
}
