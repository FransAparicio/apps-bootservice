
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
    Check,
} from 'typeorm';

@Entity('companies')

@Index('uq_companies_code', ['code'], {
    unique: true,
})

@Index('uq_companies_tax_id', ['taxId'], {
    unique: true,
    where: '"tax_id" IS NOT NULL',
})

@Check(
    'chk_companies_code',
    `length(trim(code)) > 0`,
)

@Check(
    'chk_companies_legal_name',
    `length(trim(legal_name)) > 0`,
)

export class Company {

    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({
        type: 'varchar',
        length: 20,
    })
    code!: string;

    @Column({
        name: 'legal_name',
        type: 'varchar',
        length: 150,
    })
    legalName!: string;

    @Column({
        name: 'trade_name',
        type: 'varchar',
        length: 150,
        nullable: true,
    })
    tradeName!: string | null;

    @Column({
        name: 'tax_id',
        type: 'varchar',
        length: 30,
        nullable: true,
    })
    taxId!: string | null;

    @Column({
        type: 'varchar',
        length: 254,
        nullable: true,
    })
    email!: string | null;

    @Column({
        type: 'varchar',
        length: 30,
        nullable: true,
    })
    phone!: string | null;

    @Column({
        type: 'varchar',
        length: 255,
        nullable: true,
    })
    address!: string | null;

    @Column({
        name: 'is_active',
        type: 'boolean',
        default: true,
    })
    isActive!: boolean;

    @CreateDateColumn({
        name: 'created_at',
        type: 'timestamptz',
    })
    createdAt!: Date;

    @UpdateDateColumn({
        name: 'updated_at',
        type: 'timestamptz',
    })
    updatedAt!: Date;
}