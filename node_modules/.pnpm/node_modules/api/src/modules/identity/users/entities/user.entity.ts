
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
    Check,
} from 'typeorm';

@Entity('users')

@Index('uq_users_email', ['email'], {
    unique: true,
})

@Index('uq_users_username', ['username'], {
    unique: true,
    where: '"username" IS NOT NULL',
})

@Check(
    'chk_users_email',
    `length(trim(email)) > 0`,
)

export class User {

    // Identificador global del usuario
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    // Correo electrónico único
    @Column({
        type: 'varchar',
        length: 254,
    })
    email!: string;

    // Nombre de usuario opcional
    @Column({
        type: 'varchar',
        length: 50,
        nullable: true,
    })
    username!: string | null;

    // Contraseña cifrada mediante hash
    // Puede ser NULL para futuras cuentas OAuth
    @Column({
        name: 'password_hash',
        type: 'varchar',
        length: 255,
        nullable: true,
        select: false,
    })
    passwordHash!: string | null;

    // Estado de la cuenta
    @Column({
        name: 'is_active',
        type: 'boolean',
        default: true,
    })
    isActive!: boolean;

    // Fecha de verificación del correo
    @Column({
        name: 'email_verified_at',
        type: 'timestamptz',
        nullable: true,
    })
    emailVerifiedAt!: Date | null;

    // Último inicio de sesión
    @Column({
        name: 'last_login_at',
        type: 'timestamptz',
        nullable: true,
    })
    lastLoginAt!: Date | null;

    // Fecha de creación
    @CreateDateColumn({
        name: 'created_at',
        type: 'timestamptz',
    })
    createdAt!: Date;

    // Fecha de modificación
    @UpdateDateColumn({
        name: 'updated_at',
        type: 'timestamptz',
    })
    updatedAt!: Date;

}