package com.lacucina.utils
import org.mindrot.jbcrypt.BCrypt
object PasswordHasher {
    fun hash(password: String) = BCrypt.hashpw(password, BCrypt.gensalt(12))
    fun verify(password: String, hash: String) = BCrypt.checkpw(password, hash)
}
