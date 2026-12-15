import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBranches1797221396966 implements MigrationInterface {
    name = 'AddBranches1797221396966'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "branches" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "company_id" uuid NOT NULL, "code" character varying(20) NOT NULL, "name" character varying(150) NOT NULL, "address" character varying(255), "phone" character varying(30), "email" character varying(254), "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "chk_branches_name" CHECK (length(trim(name)) > 0), CONSTRAINT "chk_branches_code" CHECK (length(trim(code)) > 0), CONSTRAINT "PK_7f37d3b42defea97f1df0d19535" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "uq_branches_company_code" ON "branches"  ("company_id", "code") `);
        await queryRunner.query(`ALTER TABLE "branches" ADD CONSTRAINT "FK_5973f79e64a27c506b07cd84b29" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "branches" DROP CONSTRAINT "FK_5973f79e64a27c506b07cd84b29"`);
        await queryRunner.query(`DROP INDEX "public"."uq_branches_company_code"`);
        await queryRunner.query(`DROP TABLE "branches"`);
    }

}
