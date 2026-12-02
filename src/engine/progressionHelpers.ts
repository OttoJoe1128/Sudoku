import { BadgeStatus } from './achievements';
import { SudokuVariant } from './sudoku';

export function filterUnlockedBadges(badges: BadgeStatus[]): BadgeStatus[] {
  return badges.filter(b => b.isUnlocked);
}

export interface VariantInfoDef {
  title: string;
  desc: string;
  mult: string;
}

export function getVariantSymbolInfoDef(variant: SudokuVariant): VariantInfoDef {
  const infoMap: Record<SudokuVariant, VariantInfoDef> = {
    classic: {
      title: "Klasik Sudoku (3x3 Blok)",
      desc: "Her satır, sütun ve 3x3 kutuda 1-9 arası rakamlar tekrarlanmadan yerleşir.",
      mult: "1.0x Puan Çarpanı"
    },
    irregular: {
      title: "Parçalı (Jigsaw) Sudoku",
      desc: "3x3 kareler yerine asimetrik düzensiz yapboz bölgeleri bulunur. Her bölgede 1-9 tek bir kez yer alır.",
      mult: "1.5x Puan Çarpanı"
    },
    killer: {
      title: "Hesap (Killer) Sudoku",
      desc: "Kafes köşesindeki hedef toplamı veren kombinasyonlar bulunur. Aynı kafeste rakam tekrar etmez.",
      mult: "1.8x Puan Çarpanı"
    },
    wordoku: {
      title: "Harfli (Wordoku) Sudoku",
      desc: "Rakamlar yerine 'A-B-C-D-E-F-G-H-I' harfleri kullanılır. Harf matrisleri çözülür.",
      mult: "1.2x Puan Çarpanı"
    },
    samurai: {
      title: "Samurai (5-Grid) Sudoku",
      desc: "5 adet birbiriyle kenetlenmiş 9x9 matris aynı anda çözülür. Kesişen köşeler ortak kullanılır.",
      mult: "2.5x Puan Çarpanı"
    }
  };

  return infoMap[variant] || infoMap.classic;
}
