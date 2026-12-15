import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {

    @ApiProperty({ format: 'uuid' })
    id!: string;


    @ApiProperty({ example: 'juan.perez@gmail.com' })
    email!: string;


    @ApiProperty({
        type: String,
        nullable: true,
        example: 'juanperez',
    })
    username!: string | null;


    @ApiProperty({ example: true })
    isActive!: boolean;


    @ApiProperty({
        type: String,
        format: 'date-time',
        nullable: true,
    })
    emailVerifiedAt!: Date | null;


    @ApiProperty({
        type: String,
        format: 'date-time',
        nullable: true,
    })
    lastLoginAt!: Date | null;


    @ApiProperty({ type: String, format: 'date-time' })
    createdAt!: Date;


    @ApiProperty({ type: String, format: 'date-time' })
    updatedAt!: Date;

}
