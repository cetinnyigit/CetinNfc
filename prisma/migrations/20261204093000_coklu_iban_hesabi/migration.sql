-- Çoklu IBAN: kaydın tek `iban`/`bank` alanı yerine IbanAccount tablosu.
--
-- Bu migration veri taşır. Sıra önemli: tablo kurulur, mevcut kayıtların
-- IBAN'ı ilk hesap olarak kopyalanır, ANCAK O ZAMAN eski kolonlar düşer.
-- Aksi hâlde sahadaki basılı kartların IBAN'ı silinirdi.

-- CreateTable
CREATE TABLE "IbanAccount" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "iban" TEXT NOT NULL,
    "bank" TEXT,
    "holder" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "IbanAccount_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IbanAccount_recordId_position_idx" ON "IbanAccount"("recordId", "position");

-- AddForeignKey
ALTER TABLE "IbanAccount" ADD CONSTRAINT "IbanAccount_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "IbanRecord"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Veri taşıma: her kaydın mevcut IBAN'ı birinci hesap olur.
-- Kimlik kayıt id'sinden türetiliyor (rastgele değil) ki migration
-- yeniden çalıştırılsa bile aynı satır üretilsin.
INSERT INTO "IbanAccount" ("id", "recordId", "iban", "bank", "holder", "position")
SELECT "id" || '-hesap-1', "id", "iban", "bank", NULL, 0
FROM "IbanRecord";

-- DropColumn
ALTER TABLE "IbanRecord" DROP COLUMN "iban";
ALTER TABLE "IbanRecord" DROP COLUMN "bank";
