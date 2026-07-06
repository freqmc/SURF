package com.lacucina.utils
import com.auth0.jwt.JWT
import com.auth0.jwt.algorithms.Algorithm
import com.auth0.jwt.exceptions.JWTVerificationException
import java.util.Date
object JwtConfig {
    private val SECRET = System.getenv("JWT_SECRET") ?: "dev-secret-change-me"
    private const val ISSUER = "la-cucina-backend"
    private val algorithm = Algorithm.HMAC256(SECRET)
    val verifier = JWT.require(algorithm).withIssuer(ISSUER).build()
    fun generateAccessToken(userId: String) = JWT.create().withIssuer(ISSUER).withClaim("userId", userId)
        .withClaim("type", "access").withExpiresAt(Date(System.currentTimeMillis() + 86400000)).sign(algorithm)
    fun generateRefreshToken(userId: String) = JWT.create().withIssuer(ISSUER).withClaim("userId", userId)
        .withClaim("type", "refresh").withExpiresAt(Date(System.currentTimeMillis() + 2592000000L)).sign(algorithm)
    fun verifyAccessToken(token: String): String? = try {
        val decoded = verifier.verify(token)
        if (decoded.getClaim("type").asString() == "access") decoded.getClaim("userId").asString() else null
    } catch (_: JWTVerificationException) { null }
}
