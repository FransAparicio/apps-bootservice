import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
    Check,
    ManyToOne,
    JoinColumn,
} from 'typeorm';

import { Company } from '../../companies/entities/company.entity.js';

@Entity('branches')

@Index('uq_branches_company_code', ['companyId', 'code'], {
    unique: true,
})

@Check(
    'chk_branches_code',
    `length(trim(code)) > 0`,
)

@Check(
    'chk_branches_name',
    `length(trim(name)) > 0`,
)

export class Branch {

    @ApiProperty({ format: 'uuid' })
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @ApiProperty({
        format: 'uuid',
        description: 'Empresa a la que pertenece la sucursal',
    })
    @Column({
        name: 'company_id',
        type: 'uuid',
    })
    companyId!: string;

    @ApiPropertyOptional({
        type: () => Company,
        description: 'Datos de la empresa asociada',
    })
    @ManyToOne(() => Company, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'company_id' })
    company?: Company;

    @ApiProperty({
        example: 'SUC-01',
        description: 'Código único de la sucursal dentro de la empresa',
        maxLength: 20,
    })
    @Column({
        type: 'varchar',
        length: 20,
    })
    code!: string;

    @ApiProperty({
        example: 'Sucursal Central',
        description: 'Nombre de la sucursal',
        maxLength: 150,
    })
    @Column({
        type: 'varchar',
        length: 150,
    })
    name!: string;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 255 })
    @Column({
        type: 'varchar',
        length: 255,
        nullable: true,
    })
    address!: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 30 })
    @Column({
        type: 'varchar',
        length: 30,
        nullable: true,
    })
    phone!: string | null;

    @ApiPropertyOptional({ type: String, nullable: true, maxLength: 254 })
    @Column({
        type: 'varchar',
        length: 254,
        nullable: true,
    })
    email!: string | null;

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
