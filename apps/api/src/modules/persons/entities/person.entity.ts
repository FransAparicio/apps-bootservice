import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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

    @ApiProperty({ format: 'uuid' })
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @ApiProperty({ enum: PersonType })
    @Column({
        name: 'person_type',
        type: 'varchar',
        length: 20,
    })
    personType!: PersonType;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 100 })
    @Column({
        name: 'first_name',
        type: 'varchar',
        length: 100,
        nullable: true,
    })
    firstName!: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 100 })
    @Column({
        name: 'last_name',
        type: 'varchar',
        length: 100,
        nullable: true,
    })
    lastName!: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 200 })
    @Column({
        name: 'business_name',
        type: 'varchar',
        length: 200,
        nullable: true,
    })
    businessName!: string | null;

    @ApiPropertyOptional({
        enum: DocumentType,
        nullable: true,
    })
    @Column({
        name: 'document_type',
        type: 'varchar',
        length: 20,
        nullable: true,
    })
    documentType!: DocumentType | null;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 30 })
    @Column({
        name: 'document_number',
        type: 'varchar',
        length: 30,
        nullable: true,
    })
    documentNumber!: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 254 })
    @Column({
        type: 'varchar',
        length: 254,
        nullable: true,
    })
    email!: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 30 })
    @Column({
        type: 'varchar',
        length: 30,
        nullable: true,
    })
    phone!: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 255 })
    @Column({
        type: 'varchar',
        length: 255,
        nullable: true,
    })
    address!: string | null;

    @ApiProperty()
    @Column({
        name: 'is_active',
        type: 'boolean',
        default: true,
    })
    isActive!: boolean;

    @ApiProperty({ type: String, format: 'date-time' })
    @CreateDateColumn({
        name: 'created_at',
        type: 'timestamptz',
    })
    createdAt!: Date;

    @ApiProperty({ type: String, format: 'date-time' })
    @UpdateDateColumn({
        name: 'updated_at',
        type: 'timestamptz',
    })
    updatedAt!: Date;
}