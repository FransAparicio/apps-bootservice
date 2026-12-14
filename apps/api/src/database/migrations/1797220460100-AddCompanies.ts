import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCompanies1797220460100 implements MigrationInterface {
    name = 'AddCompanies1797220460100'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "companies" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying(20) NOT NULL, "legal_name" character varying(150) NOT NULL, "trade_name" character varying(150), "tax_id" character varying(30), "email" character varying(254), "phone" character varying(30), "address" character varying(255), "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "chk_companies_legal_name" CHECK (length(trim(legal_name)) > 0), CONSTRAINT "chk_companies_code" CHECK (length(trim(code)) > 0), CONSTRAINT "PK_d4bc3e82a314fa9e29f652c2c22" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "uq_companies_tax_id" ON "companies"  ("tax_id") WHERE "tax_id" IS NOT NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX "uq_companies_code" ON "companies"  ("code") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."uq_companies_code"`);
        await queryRunner.query(`DROP INDEX "public"."uq_companies_tax_id"`);
        await queryRunner.query(`DROP TABLE "companies"`);
    }

}
