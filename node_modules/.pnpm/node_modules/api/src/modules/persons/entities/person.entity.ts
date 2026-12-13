import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Check,
} from 'typeorm';

import { PersonType } from '../enums/person-type.enum.js';
import { DocumentType } from '../enums/document-type.enum.js';

@Entity('persons')

@Check(
    'chk_person_type',
    `"person_type" IN ('NATURAL', 'LEGAL')`
)

@Check(
    'chk_person_document_type',
    `"document_type" IN ('CI', 'NIT', 'PASSPORT', 'OTHER')`
)

@Check(
    'chk_person_names',
    `(
        person_type = 'NATURAL'
        AND first_name IS NOT NULL
        AND last_name IS NOT NULL
        AND length(trim(first_name)) > 0
        AND length(trim(last_name)) > 0
    ) OR (
        person_type = 'LEGAL'
        AND business_name IS NOT NULL
        AND length(trim(business_name)) > 0
    )`
)

@Check(
    'chk_person_document',
    `(
        document_type IS NULL
        AND document_number IS NULL
    ) OR (
        document_type IS NOT NULL
        AND document_number IS NOT NULL
        AND length(trim(document_number)) > 0
    )`
)

export class Person {

    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({
        name: 'person_type',
        type: 'varchar',
        length: 20,
    })
    personType!: PersonType;

    @Column({
        name: 'first_name',
        type: 'varchar',
        length: 100,
        nullable: true,
    })
    firstName!: string | null;

    @Column({
        name: 'last_name',
        type: 'varchar',
        length: 100,
        nullable: true,
    })
    lastName!: string | null;

    @Column({
        name: 'business_name',
        type: 'varchar',
        length: 200,
        nullable: true,
    })
    businessName!: string | null;

    @Column({
        name: 'document_type',
        type: 'varchar',
        length: 20,
        nullable: true,
    })
    documentType!: DocumentType | null;

    @Column({
        name: 'document_number',
        type: 'varchar',
        length: 30,
        nullable: true,
    })
    documentNumber!: string | null;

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