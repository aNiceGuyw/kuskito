// Otomatik oluşturuldu: 60 kuş fotoğrafı (2027-01-01T16:17:06.650Z)
// Tek kaynak: birds-catalog.json — güncellemek için: node scripts/sync-photos.mjs
(function () {
  window.DEFAULT_BIRDS = [
  {
    "id": "bird-01",
    "number": 1,
    "name": "Kuş #01",
    "src": "photos/kus-01.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-02",
    "number": 2,
    "name": "Kuş #02",
    "src": "photos/kus-02.webp",
    "rarity": "legendary",
    "customCard": {
      "type": "chaos",
      "hp": 290,
      "move1": {
        "name": "180° Şpagat Duruşu",
        "dmg": "70",
        "desc": "İki bacağını tam açıp yerçekimine meydan okur."
      },
      "move2": {
        "name": "Efsanevi Şpagat Tekmesi",
        "dmg": "230",
        "desc": "Kimsenin beklemediği esneklikle rakibi şoka sokar."
      }
    }
  },
  {
    "id": "bird-03",
    "number": 3,
    "name": "Kuş #03",
    "src": "photos/kus-03.webp",
    "rarity": "common"
  },
  {
    "id": "bird-04",
    "number": 4,
    "name": "Kuş #04",
    "src": "photos/kus-04.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-05",
    "number": 5,
    "name": "Kuş #05",
    "src": "photos/kus-05.webp",
    "rarity": "common"
  },
  {
    "id": "bird-06",
    "number": 6,
    "name": "Kuş #06",
    "src": "photos/kus-06.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-07",
    "number": 7,
    "name": "Kuş #07",
    "src": "photos/kus-07.webp",
    "rarity": "common"
  },
  {
    "id": "bird-08",
    "number": 8,
    "name": "Kuş #08",
    "src": "photos/kus-08.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-09",
    "number": 9,
    "name": "Kuş #09",
    "src": "photos/kus-09.webp",
    "rarity": "common"
  },
  {
    "id": "bird-10",
    "number": 10,
    "name": "Kuş #10",
    "src": "photos/kus-10.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-11",
    "number": 11,
    "name": "Kuş #11",
    "src": "photos/kus-11.webp",
    "rarity": "common"
  },
  {
    "id": "bird-12",
    "number": 12,
    "name": "Kuş #12",
    "src": "photos/kus-12.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-13",
    "number": 13,
    "name": "Kuş #13",
    "src": "photos/kus-13.webp",
    "rarity": "common"
  },
  {
    "id": "bird-14",
    "number": 14,
    "name": "Kuş #14",
    "src": "photos/kus-14.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-15",
    "number": 15,
    "name": "Kuş #15",
    "src": "photos/kus-15.webp",
    "rarity": "common"
  },
  {
    "id": "bird-16",
    "number": 16,
    "name": "Kuş #16",
    "src": "photos/kus-16.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-17",
    "number": 17,
    "name": "Kuş #17",
    "src": "photos/kus-17.webp",
    "rarity": "common"
  },
  {
    "id": "bird-18",
    "number": 18,
    "name": "Kuş #18",
    "src": "photos/kus-18.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-19",
    "number": 19,
    "name": "Kuş #19",
    "src": "photos/kus-19.webp",
    "rarity": "common"
  },
  {
    "id": "bird-20",
    "number": 20,
    "name": "Kuş #20",
    "src": "photos/kus-20.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-21",
    "number": 21,
    "name": "Kuş #21",
    "src": "photos/kus-21.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-22",
    "number": 22,
    "name": "Kuş #22",
    "src": "photos/kus-22.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-23",
    "number": 23,
    "name": "Kuş #23",
    "src": "photos/kus-23.webp",
    "rarity": "common"
  },
  {
    "id": "bird-24",
    "number": 24,
    "name": "Kuş #24",
    "src": "photos/kus-24.webp",
    "rarity": "common"
  },
  {
    "id": "bird-25",
    "number": 25,
    "name": "Kuş #25",
    "src": "photos/kus-25.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-26",
    "number": 26,
    "name": "Kuş #26",
    "src": "photos/kus-26.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-27",
    "number": 27,
    "name": "Kuş #27",
    "src": "photos/kus-27.webp",
    "rarity": "common"
  },
  {
    "id": "bird-28",
    "number": 28,
    "name": "Kuş #28",
    "src": "photos/kus-28.webp",
    "rarity": "common"
  },
  {
    "id": "bird-29",
    "number": 29,
    "name": "Kuş #29",
    "src": "photos/kus-29.webp",
    "rarity": "common"
  },
  {
    "id": "bird-30",
    "number": 30,
    "name": "Kuş #30",
    "src": "photos/kus-30.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-31",
    "number": 31,
    "name": "Kuş #31",
    "src": "photos/kus-31.webp",
    "rarity": "common"
  },
  {
    "id": "bird-32",
    "number": 32,
    "name": "Kuş #32",
    "src": "photos/kus-32.webp",
    "rarity": "common"
  },
  {
    "id": "bird-33",
    "number": 33,
    "name": "Kuş #33",
    "src": "photos/kus-33.webp",
    "rarity": "common"
  },
  {
    "id": "bird-34",
    "number": 34,
    "name": "Kuş #34",
    "src": "photos/kus-34.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-35",
    "number": 35,
    "name": "Kuş #35",
    "src": "photos/kus-35.webp",
    "rarity": "common"
  },
  {
    "id": "bird-36",
    "number": 36,
    "name": "Kuş #36",
    "src": "photos/kus-36.webp",
    "rarity": "common"
  },
  {
    "id": "bird-37",
    "number": 37,
    "name": "Kuş #37",
    "src": "photos/kus-37.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-38",
    "number": 38,
    "name": "Kuş #38",
    "src": "photos/kus-38.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-39",
    "number": 39,
    "name": "Kuş #39",
    "src": "photos/kus-39.webp",
    "rarity": "common"
  },
  {
    "id": "bird-40",
    "number": 40,
    "name": "Kuş #40",
    "src": "photos/kus-40.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-41",
    "number": 41,
    "name": "Kuş #41",
    "src": "photos/kus-41.webp",
    "rarity": "common"
  },
  {
    "id": "bird-42",
    "number": 42,
    "name": "Kuş #42",
    "src": "photos/kus-42.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-43",
    "number": 43,
    "name": "Kuş #43",
    "src": "photos/kus-43.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-44",
    "number": 44,
    "name": "Kuş #44",
    "src": "photos/kus-44.webp",
    "rarity": "common"
  },
  {
    "id": "bird-45",
    "number": 45,
    "name": "Kuş #45",
    "src": "photos/kus-45.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-46",
    "number": 46,
    "name": "Kuş #46",
    "src": "photos/kus-46.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-47",
    "number": 47,
    "name": "Kuş #47",
    "src": "photos/kus-47.webp",
    "rarity": "legendary",
    "customCard": {
      "type": "sun",
      "hp": 280,
      "move1": {
        "name": "Dolap Tepesi Nöbeti",
        "dmg": "60",
        "desc": "En yüksek köşeden sessizce tüm odayı yargılar."
      },
      "move2": {
        "name": "Yüksekten Pusu Dalışı",
        "dmg": "220",
        "desc": "Dolap üstünden tek saniyede kafana iner."
      }
    }
  },
  {
    "id": "bird-48",
    "number": 48,
    "name": "Kuş #48",
    "src": "photos/kus-48.webp",
    "rarity": "legendary",
    "customCard": {
      "type": "fluffy",
      "hp": 310,
      "move1": {
        "name": "Tüy Tacı Selamı",
        "dmg": "60+",
        "desc": "Kafasındaki tek tüy düşmezse +50 karizma hasarı."
      },
      "move2": {
        "name": "Kraliyet Tüy Aurası",
        "dmg": "240",
        "desc": "Başındaki tüy tacıyla tüm kuşların kralı ilan edilir."
      }
    }
  },
  {
    "id": "bird-49",
    "number": 49,
    "name": "Kuş #49",
    "src": "photos/kus-49.webp",
    "rarity": "common"
  },
  {
    "id": "bird-50",
    "number": 50,
    "name": "Kuş #50",
    "src": "photos/kus-50.webp",
    "rarity": "legendary",
    "customCard": {
      "type": "forest",
      "hp": 270,
      "move1": {
        "name": "Mikro Adım",
        "dmg": "50+",
        "desc": "O kadar minik ki rakibin ıskalama şansı %50."
      },
      "move2": {
        "name": "Minyatür Kaos Patlaması",
        "dmg": "210",
        "desc": "Boyundan 100 kat büyük özgüvenle sahneyi dağıtır."
      }
    }
  },
  {
    "id": "bird-51",
    "number": 51,
    "name": "Kuş #51",
    "src": "photos/kus-51.webp",
    "rarity": "common"
  },
  {
    "id": "bird-52",
    "number": 52,
    "name": "Kuş #52",
    "src": "photos/kus-52.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-53",
    "number": 53,
    "name": "Kuş #53",
    "src": "photos/kus-53.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-54",
    "number": 54,
    "name": "Kuş #54",
    "src": "photos/kus-54.webp",
    "rarity": "epic"
  },
  {
    "id": "bird-55",
    "number": 55,
    "name": "Kuş #55",
    "src": "photos/kus-55.webp",
    "rarity": "common"
  },
  {
    "id": "bird-56",
    "number": 56,
    "name": "Kuş #56",
    "src": "photos/kus-56.webp",
    "rarity": "legendary",
    "customCard": {
      "type": "night",
      "hp": 300,
      "move1": {
        "name": "Camdaki Yansıma",
        "dmg": "80",
        "desc": "Kendi yansımasıyla bakışıp derin düşüncelere dalar."
      },
      "move2": {
        "name": "Varoluşsal Bakış",
        "dmg": "250",
        "desc": "Pencereden uzaklara bakıp rakibi efkâra sürükler."
      }
    }
  },
  {
    "id": "bird-57",
    "number": 57,
    "name": "Kuş #57",
    "src": "photos/kus-57.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-58",
    "number": 58,
    "name": "Kuş #58",
    "src": "photos/kus-58.webp",
    "rarity": "rare"
  },
  {
    "id": "bird-59",
    "number": 59,
    "name": "Kuş #59",
    "src": "photos/kus-59.webp",
    "rarity": "common"
  },
  {
    "id": "bird-60",
    "number": 60,
    "name": "Kuş #60",
    "src": "photos/kus-60.webp",
    "rarity": "epic"
  }
];
  window.USING_PLACEHOLDER_BIRDS = false;
})();
