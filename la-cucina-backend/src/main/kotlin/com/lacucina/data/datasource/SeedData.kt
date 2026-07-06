package com.lacucina.data.datasource

import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import org.jetbrains.exposed.sql.*
import org.jetbrains.exposed.sql.transactions.transaction
import org.slf4j.LoggerFactory
import java.time.Instant as JavaInstant

object SeedData {
    private val logger = LoggerFactory.getLogger(SeedData::class.java)
    private val json = Json { encodeDefaults = true }

    fun seedIfEmpty() {
        transaction {
            val count = MasterClassesTable.selectAll().count()
            if (count > 0) {
                logger.info("Seed data already exists ($count classes), skipping")
                return@transaction
            }

            val now = JavaInstant.now()

            val classes = listOf(
                mapOf(
                    "id" to "1", "title" to "Паста карбонара с беконом",
                    "description" to "Освоим классический римский рецепт карбонары.",
                    "chef" to "Андрей Соколов", "chefRating" to 4.9,
                    "date" to "Сегодня", "time" to "19:00", "durationHours" to 2.5,
                    "difficulty" to "NEWBIE", "cuisine" to "ITALIAN",
                    "price" to 3500, "rentPrice" to 500, "totalSeats" to 8, "freeSeats" to 3,
                    "images" to json.encodeToString(listOf("https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800")),
                    "ingredients" to json.encodeToString(listOf("Спагетти 400 г", "Гуанчале 150 г", "Яйца 4 шт")),
                    "address" to "ул. Пречистенка, 12, студия 3",
                    "isNew" to false, "isHit" to true, "availableRentCount" to 5
                ),
                mapOf(
                    "id" to "2", "title" to "Суши и роллы с нуля",
                    "description" to "Научимся готовить идеальный рис для суши.",
                    "chef" to "Виктор Ким", "chefRating" to 4.8,
                    "date" to "Завтра", "time" to "12:00", "durationHours" to 3.0,
                    "difficulty" to "INTERMEDIATE", "cuisine" to "JAPANESE",
                    "price" to 4200, "rentPrice" to 500, "totalSeats" to 6, "freeSeats" to 1,
                    "images" to json.encodeToString(listOf("https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800")),
                    "ingredients" to json.encodeToString(listOf("Рис для суши 300 г", "Лосось 200 г")),
                    "address" to "ул. Пречистенка, 12, студия 3",
                    "isNew" to true, "isHit" to false, "availableRentCount" to 3
                )
            )

            for (cls in classes) {
                MasterClassesTable.insert {
                    it[id] = cls["id"] as String
                    it[title] = cls["title"] as String
                    it[description] = cls["description"] as String
                    it[chef] = cls["chef"] as String
                    it[chefRating] = cls["chefRating"] as Double
                    it[date] = cls["date"] as String
                    it[time] = cls["time"] as String
                    it[durationHours] = cls["durationHours"] as Double
                    it[difficulty] = cls["difficulty"] as String
                    it[cuisine] = cls["cuisine"] as String
                    it[price] = cls["price"] as Int
                    it[rentPrice] = cls["rentPrice"] as Int
                    it[totalSeats] = cls["totalSeats"] as Int
                    it[freeSeats] = cls["freeSeats"] as Int
                    it[images] = cls["images"] as String
                    it[ingredients] = cls["ingredients"] as String
                    it[address] = cls["address"] as String
                    it[isNew] = cls["isNew"] as Boolean
                    it[isHit] = cls["isHit"] as Boolean
                    it[availableRentCount] = cls["availableRentCount"] as Int
                    it[createdAt] = now
                }
            }

            logger.info("Seeded ${classes.size} master classes")
        }
    }
}
