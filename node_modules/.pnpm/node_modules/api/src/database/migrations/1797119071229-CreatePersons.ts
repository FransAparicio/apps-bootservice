import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePersons1797119071229 implements MigrationInterface {
    name = 'CreatePersons1797119071229'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

        await queryRunner.query(`CREATE TABLE "persons" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "person_type" character varying(20) NOT NULL, "first_name" character varying(100), "last_name" character varying(100), "business_name" character varying(200), "document_type" character varying(20), "document_number" character varying(30), "email" character varying(254), "phone" character varying(30), "address" character varying(255), "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "chk_person_document" CHECK ((
        document_type IS NULL
        AND document_number IS NULL
    ) OR (
        document_type IS NOT NULL
        AND document_number IS NOT NULL
        AND length(trim(document_number)) > 0
    )), CONSTRAINT "chk_person_names" CHECK ((
        person_type = 'NATURAL'
        AND first_name IS NOT NULL
        AND last_name IS NOT NULL
        AND length(trim(first_name)) > 0
        AND length(trim(last_name)) > 0
    ) OR (
        person_type = 'LEGAL'
        AND business_name IS NOT NULL
        AND length(trim(business_name)) > 0
    )), CONSTRAINT "chk_person_document_type" CHECK ("document_type" IN ('CI', 'NIT', 'PASSPORT', 'OTHER')), CONSTRAINT "chk_person_type" CHECK ("person_type" IN ('NATURAL', 'LEGAL')), CONSTRAINT "PK_74278d8812a049233ce41440ac7" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "persons"`);
    }

}
