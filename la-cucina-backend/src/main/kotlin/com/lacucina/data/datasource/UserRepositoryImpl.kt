package com.lacucina.data.datasource

import org.jetbrains.exposed.sql.Op
import com.lacucina.domain.enums.LoyaltyStatus
import com.lacucina.domain.model.User
import com.lacucina.domain.repository.UserRepository
import kotlinx.datetime.Instant as KotlinInstant
import org.jetbrains.exposed.sql.*
import org.jetbrains.exposed.sql.transactions.transaction
import java.time.Instant as JavaInstant

class UserRepositoryImpl : UserRepository {

    override suspend fun findById(id: String): User? = transaction {
        UsersTable.selectAll().where { UsersTable.id eq id }.map { it.toUser() }.singleOrNull()
    }

    override suspend fun findByPhone(phone: String): User? = transaction {
        UsersTable.selectAll().where { UsersTable.phone eq phone }.map { it.toUser() }.singleOrNull()
    }

    override suspend fun findByEmail(email: String): User? = transaction {
        UsersTable.selectAll().where { UsersTable.email eq email }.map { it.toUser() }.singleOrNull()
    }

    override suspend fun create(user: User): User = transaction {
        UsersTable.insert {
            it[id] = user.id
            it[name] = user.name
            it[phone] = user.phone
            it[email] = user.email
            it[passwordHash] = user.passwordHash
            it[allergies] = user.allergies
            it[loyaltyStatus] = user.loyaltyStatus.name
            it[visitCount] = user.visitCount
            it[totalSpent] = user.totalSpent
            it[memberSince] = JavaInstant.ofEpochMilli(user.memberSince.toEpochMilliseconds())
            it[createdAt] = JavaInstant.ofEpochMilli(user.createdAt.toEpochMilliseconds())
            it[updatedAt] = JavaInstant.ofEpochMilli(user.updatedAt.toEpochMilliseconds())
        }
        user
    }

    override suspend fun update(user: User): User = transaction {
        UsersTable.update({ Op.build { UsersTable.id eq user.id } }) {
            it[name] = user.name
            it[phone] = user.phone
            it[email] = user.email
            it[allergies] = user.allergies
            it[loyaltyStatus] = user.loyaltyStatus.name
            it[visitCount] = user.visitCount
            it[totalSpent] = user.totalSpent
            it[updatedAt] = JavaInstant.now()
        }
        user
    }

   override suspend fun delete(id: String): Boolean = transaction {
        UsersTable.deleteWhere { Op.build { UsersTable.id eq id } } > 0
    }

    private fun ResultRow.toUser() = User(
        id = this[UsersTable.id],
        name = this[UsersTable.name],
        phone = this[UsersTable.phone],
        email = this[UsersTable.email],
        passwordHash = this[UsersTable.passwordHash],
        allergies = this[UsersTable.allergies],
        loyaltyStatus = LoyaltyStatus.valueOf(this[UsersTable.loyaltyStatus]),
        visitCount = this[UsersTable.visitCount],
        totalSpent = this[UsersTable.totalSpent],
        memberSince = KotlinInstant.fromEpochMilliseconds(this[UsersTable.memberSince].toEpochMilli()),
        createdAt = KotlinInstant.fromEpochMilliseconds(this[UsersTable.createdAt].toEpochMilli()),
        updatedAt = KotlinInstant.fromEpochMilliseconds(this[UsersTable.updatedAt].toEpochMilli())
    )
}
