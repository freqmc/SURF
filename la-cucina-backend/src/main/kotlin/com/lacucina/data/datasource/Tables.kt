package com.lacucina.data.datasource

import org.jetbrains.exposed.sql.Table
import org.jetbrains.exposed.sql.javatime.timestamp

object UsersTable : Table("users") {
    val id = varchar("id", 36)
    val name = varchar("name", 100)
    val phone = varchar("phone", 20).uniqueIndex()
    val email = varchar("email", 100).uniqueIndex()
    val passwordHash = varchar("password_hash", 255)
    val allergies = text("allergies").default("")
    val loyaltyStatus = varchar("loyalty_status", 50).default("REGULAR")
    val visitCount = integer("visit_count").default(0)
    val totalSpent = integer("total_spent").default(0)
    val memberSince = timestamp("member_since")
    val createdAt = timestamp("created_at")
    val updatedAt = timestamp("updated_at")
    override val primaryKey = PrimaryKey(id)
}

object MasterClassesTable : Table("master_classes") {
    val id = varchar("id", 36)
    val title = varchar("title", 200)
    val description = text("description")
    val chef = varchar("chef", 100)
    val chefRating = double("chef_rating")
    val date = varchar("date", 50)
    val time = varchar("time", 10)
    val durationHours = double("duration_hours")
    val difficulty = varchar("difficulty", 50)
    val cuisine = varchar("cuisine", 50)
    val price = integer("price")
    val rentPrice = integer("rent_price")
    val totalSeats = integer("total_seats")
    val freeSeats = integer("free_seats")
    val images = text("images")
    val ingredients = text("ingredients")
    val address = varchar("address", 300)
    val isNew = bool("is_new").default(false)
    val isHit = bool("is_hit").default(false)
    val availableRentCount = integer("available_rent_count").default(5)
    val createdAt = timestamp("created_at")
    override val primaryKey = PrimaryKey(id)
}

object BookingsTable : Table("bookings") {
    val id = varchar("id", 36)
    val userId = varchar("user_id", 36).references(UsersTable.id)
    val classId = varchar("class_id", 36).references(MasterClassesTable.id)
    val status = varchar("status", 50)
    val equipment = varchar("equipment", 20)
    val permanentAllergies = text("permanent_allergies").default("")
    val tempAllergies = text("temp_allergies").default("")
    val totalPrice = integer("total_price")
    val cancellationReason = text("cancellation_reason").nullable()
    val chefRating = integer("chef_rating").nullable()
    val classRating = integer("class_rating").nullable()
    val ratingComment = text("rating_comment").nullable()
    val createdAt = timestamp("created_at")
    val updatedAt = timestamp("updated_at")
    override val primaryKey = PrimaryKey(id)
}
