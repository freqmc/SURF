package com.lacucina.config
import com.zaxxer.hikari.HikariConfig
import com.zaxxer.hikari.HikariDataSource
import org.jetbrains.exposed.sql.Database
object DatabaseConfig {
    fun init() {
        val host = System.getenv("DB_HOST") ?: "localhost"
        val port = System.getenv("DB_PORT") ?: "5432"
        val dbName = System.getenv("DB_NAME") ?: "lacucina"
        val user = System.getenv("DB_USER") ?: "lacucina_user"
        val password = System.getenv("DB_PASSWORD") ?: "secret_password"
        val hikariConfig = HikariConfig().apply {
            jdbcUrl = "jdbc:postgresql://$host:$port/$dbName"
            username = user; this.password = password
            driverClassName = "org.postgresql.Driver"
            maximumPoolSize = 10; validate()
        }
        Database.connect(HikariDataSource(hikariConfig))
    }
}
