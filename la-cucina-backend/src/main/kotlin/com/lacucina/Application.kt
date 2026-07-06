package com.lacucina

import com.lacucina.api.exceptions.configureExceptionHandling
import com.lacucina.api.routes.authRoutes
import com.lacucina.api.routes.bookingRoutes
import com.lacucina.api.routes.classRoutes
import com.lacucina.api.routes.userRoutes
import com.lacucina.config.DatabaseConfig
import com.lacucina.data.datasource.Migration
import com.lacucina.data.datasource.SeedData
import com.lacucina.di.appModule
import com.lacucina.utils.JwtConfig
import io.ktor.http.*
import io.ktor.serialization.kotlinx.json.*
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.auth.jwt.*
import io.ktor.server.engine.*
import io.ktor.server.netty.*
import io.ktor.server.plugins.contentnegotiation.*
import io.ktor.server.plugins.cors.routing.*
import io.ktor.server.plugins.defaultheaders.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import kotlinx.serialization.json.Json
import org.koin.ktor.plugin.Koin

fun main() {
    embeddedServer(Netty, port = 8080, host = "0.0.0.0", module = Application::module)
        .start(wait = true)
}

fun Application.module() {
    // 1. Подключение к PostgreSQL
    DatabaseConfig.init()
    
    // 2. Создание таблиц в БД
    Migration.up()
    
    // 3. Заполнение БД тестовыми данными
    SeedData.seedIfEmpty()

    // 4. DI (Koin)
    install(Koin) { modules(appModule) }

    // 5. JSON serialization
    install(ContentNegotiation) {
        json(Json {
            prettyPrint = true
            isLenient = true
            ignoreUnknownKeys = true
            encodeDefaults = true
        })
    }

    // 6. CORS (для связи с Frontend)
    install(CORS) {
        anyHost()
        allowHeader(HttpHeaders.ContentType)
        allowHeader(HttpHeaders.Authorization)
        allowMethod(HttpMethod.Get)
        allowMethod(HttpMethod.Post)
        allowMethod(HttpMethod.Put)
        allowMethod(HttpMethod.Patch)
        allowMethod(HttpMethod.Delete)
        allowCredentials = true
    }

    // 7. Default Headers
    install(DefaultHeaders) {
        header("X-Engine", "LaCucina-Ktor")
    }

    // 8. JWT Authentication
    install(Authentication) {
        jwt("auth-jwt") {
            realm = "la-cucina-backend"
            verifier(JwtConfig.verifier)
            validate { credential ->
                if (credential.payload.getClaim("userId")?.asString() != null) {
                    JWTPrincipal(credential.payload)
                } else {
                    null
                }
            }
            challenge { _, _ ->
                call.respond(
                    HttpStatusCode.Unauthorized,
                    mapOf("success" to false, "error" to "Token is not valid or has expired")
                )
            }
        }
    }

    // 9. Обработка ошибок
    configureExceptionHandling()

    // 10. Маршруты (API endpoints)
    routing {
        get("/") { call.respondText("🍳 La Cucina Backend API is running") }
        get("/health") {
            call.respond(mapOf("status" to "ok", "timestamp" to System.currentTimeMillis()))
        }
        
        authRoutes()
        classRoutes()
        bookingRoutes()
        userRoutes()
    }
}
