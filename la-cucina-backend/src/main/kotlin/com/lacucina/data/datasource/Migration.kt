package com.lacucina.data.datasource

import org.jetbrains.exposed.sql.SchemaUtils
import org.jetbrains.exposed.sql.transactions.transaction
import org.slf4j.LoggerFactory

object Migration {
    private val logger = LoggerFactory.getLogger(Migration::class.java)

    fun up() {
        transaction {
            SchemaUtils.create(UsersTable, MasterClassesTable, BookingsTable)
            logger.info("Database schema created/updated")
        }
    }
}
