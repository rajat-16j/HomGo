export const services = [
  {
    id:1,

    name:"Interior Painting",

    image:"/images/interior.jpg",

    description:
      "Premium interior painting service with crack repair, putty work, primer coating and luxury finish.",

    completionTime:{
      economy:"7-10 Days",
      advanced:"5-7 Days",
      luxury:"4-6 Days",
      ultraLuxury:"3-5 Days"
    },

    warranty:{
      economy:"1 Year",
      advanced:"3 Years",
      luxury:"5 Years",
      ultraLuxury:"7 Years"
    },

    packages:{
      economy:{
        rate:7,
        brands:{

  "Asian Paints":[
    "Tractor Emulsion",
    "Tractor Shyne",
    "Apcolite Premium Emulsion",
    "Apcolite Advanced",
    "Royale Luxury Emulsion",
    "Royale Shyne",
    "Royale Aspira",
    "Royale Glitz"
  ],

  "Berger":[
    "Bison Emulsion",
    "Easy Clean",
    "Silk Glamour",
    "Silk Luxury"
  ],

  "Dulux":[
    "Promise Interior",
    "Velvet Touch",
    "SuperClean",
    "EasyCare"
  ],

  "Nerolac":[
    "Beauty Gold",
    "Beauty Smooth",
    "Impressions HD",
    "Little Master"
  ],

  "Indigo Paints":[
    "Interior Emulsion",
    "Premium Interior",
    "Luxury Interior"
  ],

  "JSW Paints":[
    "Airlux",
    "Halo Interior"
  ]

}
      },

      advanced:{
        rate:18,
        brands:{

  "Asian Paints":[
    "Apcolite Premium",
    "Apcolite Advanced",
    "Royale Luxury",
    "Royale Shyne"
  ],

  "Berger":[
    "Silk Glamour",
    "Silk Luxury",
    "Easy Clean"
  ],

  "Dulux":[
    "Velvet Touch",
    "EasyCare",
    "Promise Interior"
  ],

  "Nerolac":[
    "Impressions HD",
    "Beauty Gold"
  ],

  "Indigo Paints":[
    "Luxury Interior",
    "Premium Interior"
  ],

  "JSW Paints":[
    "Halo Interior"
  ]

}
      },

      luxury:{
        rate:28,
        brands:{

  "Asian Paints":[
    "Royale Luxury",
    "Royale Shyne",
    "Royale Aspira",
    "Royale Glitz"
  ],

  "Berger":[
    "Silk Luxury"
  ],

  "Dulux":[
    "Velvet Touch",
    "Luxury Silk"
  ],

  "Nerolac":[
    "Impressions HD"
  ],

  "Indigo Paints":[
    "Luxury Interior"
  ]

}
      },

      ultraLuxury:{
        rate:40,
        brands:{

  "Asian Paints":[
    "Royale Aspira",
    "Royale Glitz"
  ],

  "Berger":[
    "Silk Luxury"
  ],

  "Dulux":[
    "Luxury Silk"
  ],

  "Nerolac":[
    "Impressions HD"
  ],

  "Indigo Paints":[
    "Luxury Interior"
  ]

}
      }
    },

    wallConditionCharges:{
      newWall:0,
      repainting:2,
      crackedWall:5,
      dampWall:8,
      waterDamage:12
    },

    primerOptions:{
      basic:2,
      premium:4,
      waterproof:7
    },

    puttyOptions:{
      none:0,
      oneCoat:4,
      twoCoat:8,
      premium:12
    },

    textureOptions:{
      none:0,
      royalPlay:25,
      marble:45,
      stone:55,
      italian:80,
      metallic:100
    },

    waterproofingOptions:{
      none:0,
      bathroom:15,
      terrace:25,
      exterior:30
    },

    furnitureProtection:{
      standard:0,
      premium:1500,
      fullShift:3500
    },

    timelineCharges:{
      standard:0,
      priority:10,
      express:20
    },

    features:[
      "Surface Preparation",
      "Crack Filling",
      "Premium Putty",
      "Primer Application",
      "Luxury Paint Finish",
      "Furniture Protection",
      "Color Consultation",
      "Professional Cleanup",
      "Warranty Certificate"
    ]
  },

  {
    id:2,

    name:"Exterior Painting",

    image:"/images/exterior.jpg",

    description:
      "Weather resistant exterior painting solution with waterproof coating and UV protection.",

    completionTime:{
      economy:"8-12 Days",
      advanced:"6-8 Days",
      luxury:"5-7 Days",
      ultraLuxury:"4-6 Days"
    },

    warranty:{
      economy:"2 Years",
      advanced:"4 Years",
      luxury:"6 Years",
      ultraLuxury:"8 Years"
    },

    packages:{
      economy:{
        rate:7,
        brands:{

  "Asian Paints":[
    "Tractor Emulsion",
    "Tractor Shyne",
    "Apcolite Premium Emulsion",
    "Apcolite Advanced",
    "Royale Luxury Emulsion",
    "Royale Shyne",
    "Royale Aspira",
    "Royale Glitz"
  ],

  "Berger":[
    "Bison Emulsion",
    "Easy Clean",
    "Silk Glamour",
    "Silk Luxury"
  ],

  "Dulux":[
    "Promise Interior",
    "Velvet Touch",
    "SuperClean",
    "EasyCare"
  ],

  "Nerolac":[
    "Beauty Gold",
    "Beauty Smooth",
    "Impressions HD",
    "Little Master"
  ],

  "Indigo Paints":[
    "Interior Emulsion",
    "Premium Interior",
    "Luxury Interior"
  ],

  "JSW Paints":[
    "Airlux",
    "Halo Interior"
  ]

}
      },

      advanced:{
        rate:22,
        brands:{

  "Asian Paints":[
    "Apex Economy",
    "Apex Advanced",
    "Apex Ultima"
  ],

  "Berger":[
    "WeatherCoat Smooth",
    "WeatherCoat Long Life"
  ],

  "Dulux":[
    "Weathershield Max",
    "Weathershield Protect"
  ],

  "Nerolac":[
    "Excel Total",
    "Excel Everlast"
  ],

  "Indigo Paints":[
    "Exterior Emulsion",
    "Dirtproof Exterior"
  ]

}
      },

      luxury:{
        rate:32,
       brands:{

  "Asian Paints":[
    "Royale Luxury",
    "Royale Shyne",
    "Royale Aspira",
    "Royale Glitz"
  ],

  "Berger":[
    "Silk Luxury"
  ],

  "Dulux":[
    "Velvet Touch",
    "Luxury Silk"
  ],

  "Nerolac":[
    "Impressions HD"
  ],

  "Indigo Paints":[
    "Luxury Interior"
  ]

}
      },

      ultraLuxury:{
        rate:45,
        brands:{

  "Asian Paints":[
    "Royale Aspira",
    "Royale Glitz"
  ],

  "Berger":[
    "Silk Luxury"
  ],

  "Dulux":[
    "Luxury Silk"
  ],

  "Nerolac":[
    "Impressions HD"
  ],

  "Indigo Paints":[
    "Luxury Interior"
  ]

}
      }
    },

    wallConditionCharges:{
      newWall:0,
      repainting:3,
      crackedWall:6,
      dampWall:10,
      waterDamage:15
    },

    primerOptions:{
      basic:3,
      premium:5,
      waterproof:8
    },

    puttyOptions:{
      none:0,
      oneCoat:5,
      twoCoat:10,
      premium:15
    },

    textureOptions:{
      none:0,
      royalPlay:30,
      marble:50,
      stone:65,
      italian:90,
      metallic:120
    },

    waterproofingOptions:{
      none:0,
      bathroom:20,
      terrace:30,
      exterior:40
    },

    furnitureProtection:{
      standard:0,
      premium:1500,
      fullShift:3500
    },

    timelineCharges:{
      standard:0,
      priority:10,
      express:20
    },

    features:[
      "UV Protection",
      "Weather Resistant",
      "Crack Repair",
      "Waterproof Coating",
      "Premium Finish",
      "Long Life Durability"
    ]
  },

  {
    id:3,

    name:"Texture Painting",

    image:"/images/texture.png",

    description:
      "Luxury texture wall finishes including Royal Play, Marble, Stone and Italian effects.",

    completionTime:{
      economy:"4-6 Days",
      advanced:"3-5 Days",
      luxury:"2-4 Days",
      ultraLuxury:"2-3 Days"
    },

    warranty:{
      economy:"2 Years",
      advanced:"4 Years",
      luxury:"5 Years",
      ultraLuxury:"7 Years"
    },

    packages:{
      economy:{
        rate:25,
        brands:{

  "Asian Paints":[
    "Tractor Emulsion",
    "Tractor Shyne",
    "Apcolite Premium Emulsion",
    "Apcolite Advanced",
    "Royale Luxury Emulsion",
    "Royale Shyne",
    "Royale Aspira",
    "Royale Glitz"
  ],

  "Berger":[
    "Bison Emulsion",
    "Easy Clean",
    "Silk Glamour",
    "Silk Luxury"
  ],

  "Dulux":[
    "Promise Interior",
    "Velvet Touch",
    "SuperClean",
    "EasyCare"
  ],

  "Nerolac":[
    "Beauty Gold",
    "Beauty Smooth",
    "Impressions HD",
    "Little Master"
  ],

  "Indigo Paints":[
    "Interior Emulsion",
    "Premium Interior",
    "Luxury Interior"
  ],

  "JSW Paints":[
    "Airlux",
    "Halo Interior"
  ]

}
      },

      advanced:{
        rate:40,
        brands:{

  "Asian Paints":[
    "Apcolite Premium",
    "Apcolite Advanced",
    "Royale Luxury",
    "Royale Shyne"
  ],

  "Berger":[
    "Silk Glamour",
    "Silk Luxury",
    "Easy Clean"
  ],

  "Dulux":[
    "Velvet Touch",
    "EasyCare",
    "Promise Interior"
  ],

  "Nerolac":[
    "Impressions HD",
    "Beauty Gold"
  ],

  "Indigo Paints":[
    "Luxury Interior",
    "Premium Interior"
  ],

  "JSW Paints":[
    "Halo Interior"
  ]

}
      },

      luxury:{
        rate:60,
        brands:{

  "Asian Paints":[
    "Royale Luxury",
    "Royale Shyne",
    "Royale Aspira",
    "Royale Glitz"
  ],

  "Berger":[
    "Silk Luxury"
  ],

  "Dulux":[
    "Velvet Touch",
    "Luxury Silk"
  ],

  "Nerolac":[
    "Impressions HD"
  ],

  "Indigo Paints":[
    "Luxury Interior"
  ]

}
      },

      ultraLuxury:{
        rate:90,
        brands:{

  "Asian Paints":[
    "Royale Aspira",
    "Royale Glitz"
  ],

  "Berger":[
    "Silk Luxury"
  ],

  "Dulux":[
    "Luxury Silk"
  ],

  "Nerolac":[
    "Impressions HD"
  ],

  "Indigo Paints":[
    "Luxury Interior"
  ]

}
      }
    },

    wallConditionCharges:{
      newWall:0,
      repainting:2,
      crackedWall:5,
      dampWall:8,
      waterDamage:12
    },

    primerOptions:{
      basic:2,
      premium:4,
      waterproof:7
    },

    puttyOptions:{
      none:0,
      oneCoat:4,
      twoCoat:8,
      premium:12
    },

    textureOptions:{
      none:0,
      royalPlay:25,
      marble:45,
      stone:55,
      italian:80,
      metallic:100
    },

    waterproofingOptions:{
      none:0,
      bathroom:15,
      terrace:25,
      exterior:30
    },

    furnitureProtection:{
      standard:0,
      premium:1500,
      fullShift:3500
    },

    timelineCharges:{
      standard:0,
      priority:10,
      express:20
    },

    features:[
      "Designer Finish",
      "Premium Texture",
      "Luxury Look",
      "Modern Style",
      "Long Lasting"
    ]
  }
];