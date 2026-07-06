package com.lacucina.data.datasource

import com.lacucina.domain.enums.CuisineType
import com.lacucina.domain.enums.DifficultyLevel
import com.lacucina.domain.model.MasterClass
import com.lacucina.domain.repository.ClassRepository
import kotlinx.datetime.Instant as KotlinInstant
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.builtins.serializer
import kotlinx.serialization.json.Json
import org.jetbrains.exposed.sql.*
import org.jetbrains.exposed.sql.transactions.transaction
import java.time.Instant as JavaInstant

class ClassRepositoryImpl : ClassRepository {
    private val json = Json { ignoreUnknownKeys = true }

    override suspend fun findAll(): List<MasterClass> = transaction {
        MasterClassesTable.selectAll().orderBy(MasterClassesTable.createdAt, SortOrder.DESC)
            .map { it.toModel() }
    }

    override suspend fun findById(id: String): MasterClass? = transaction {
        MasterClassesTable.selectAll().where { MasterClassesTable.id eq id }
            .map { it.toModel() }.singleOrNull()
    }

    override suspend fun findByDate(date: String): List<MasterClass> = transaction {
        MasterClassesTable.selectAll().where { MasterClassesTable.date eq date }
            .map { it.toModel() }
    }

    override suspend fun decrementFreeSeats(id: String): Boolean = transaction {
        val cls = MasterClassesTable.selectAll().where { MasterClassesTable.id eq id }.singleOrNull()
            ?: return@transaction false
        val currentFree = cls[MasterClassesTable.freeSeats]
        if (currentFree <= 0) return@transaction false

        MasterClassesTable.update({ MasterClassesTable.id eq id }) {
            it[freeSeats] = currentFree - 1
        }
        true
    }

    override suspend fun incrementFreeSeats(id: String): Boolean = transaction {
        val cls = MasterClassesTable.selectAll().where { MasterClassesTable.id eq id }.singleOrNull()
            ?: return@transaction false
        val currentFree = cls[MasterClassesTable.freeSeats]
        val total = cls[MasterClassesTable.totalSeats]
        if (currentFree >= total) return@transaction false

        MasterClassesTable.update({ MasterClassesTable.id eq id }) {
            it[freeSeats] = currentFree + 1
        }
        true
    }

    private fun ResultRow.toModel() = MasterClass(
        id = this[MasterClassesTable.id],
        title = this[MasterClassesTable.title],
        description = this[MasterClassesTable.description],
        chef = this[MasterClassesTable.chef],
        chefRating = this[MasterClassesTable.chefRating],
        date = this[MasterClassesTable.date],
        time = this[MasterClassesTable.time],
        durationHours = this[MasterClassesTable.durationHours],
        difficulty = DifficultyLevel.valueOf(this[MasterClassesTable.difficulty]),
        cuisine = CuisineType.valueOf(this[MasterClassesTable.cuisine]),
        price = this[MasterClassesTable.price],
        rentPrice = this[MasterClassesTable.rentPrice],
        totalSeats = this[MasterClassesTable.totalSeats],
        freeSeats = this[MasterClassesTable.freeSeats],
        images = json.decodeFromString(ListSerializer(String.serializer()), this[MasterClassesTable.images]),
        ingredients = json.decodeFromString(ListSerializer(String.serializer()), this[MasterClassesTable.ingredients]),
        address = this[MasterClassesTable.address],
        isNew = this[MasterClassesTable.isNew],
        isHit = this[MasterClassesTable.isHit],
        availableRentCount = this[MasterClassesTable.availableRentCount],
        createdAt = KotlinInstant.fromEpochMilliseconds(this[MasterClassesTable.createdAt].toEpochMilli())
    )
}
