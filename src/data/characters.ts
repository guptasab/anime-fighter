import { Character, Rarity, AnimeeSeries } from '../types';

export const CHARACTERS: Character[] = [
    // Demon Slayer Characters
    {
        id: 'tanjiro',
        name: 'Tanjiro Kamado',
        series: AnimeeSeries.DEMON_SLAYER,
        rarity: Rarity.EPIC,
        stats: {
            hp: 120,
            attack: 25,
            defense: 18,
            speed: 20
        },
        ability: {
            name: 'Water Breathing: Tenth Form',
            description: 'Powerful water technique that deals massive damage',
            damage: 50,
            cooldown: 3
        }
    },
    {
        id: 'nezuko',
        name: 'Nezuko Kamado',
        series: AnimeeSeries.DEMON_SLAYER,
        rarity: Rarity.LEGENDARY,
        stats: {
            hp: 140,
            attack: 30,
            defense: 20,
            speed: 25
        },
        ability: {
            name: 'Exploding Blood',
            description: 'Blood demon art that burns enemies',
            damage: 60,
            cooldown: 3
        }
    },
    {
        id: 'zenitsu',
        name: 'Zenitsu Agatsuma',
        series: AnimeeSeries.DEMON_SLAYER,
        rarity: Rarity.RARE,
        stats: {
            hp: 100,
            attack: 28,
            defense: 12,
            speed: 30
        },
        ability: {
            name: 'Thunder Breathing: First Form',
            description: 'Lightning fast strike',
            damage: 45,
            cooldown: 2
        }
    },
    {
        id: 'inosuke',
        name: 'Inosuke Hashibira',
        series: AnimeeSeries.DEMON_SLAYER,
        rarity: Rarity.RARE,
        stats: {
            hp: 115,
            attack: 27,
            defense: 15,
            speed: 22
        },
        ability: {
            name: 'Beast Breathing: Seventh Form',
            description: 'Wild slashing attack',
            damage: 42,
            cooldown: 2
        }
    },

    // Naruto Characters
    {
        id: 'naruto',
        name: 'Naruto Uzumaki',
        series: AnimeeSeries.NARUTO,
        rarity: Rarity.LEGENDARY,
        stats: {
            hp: 150,
            attack: 32,
            defense: 22,
            speed: 24
        },
        ability: {
            name: 'Rasengan',
            description: 'Spiraling sphere of chakra',
            damage: 65,
            cooldown: 3
        }
    },
    {
        id: 'sasuke',
        name: 'Sasuke Uchiha',
        series: AnimeeSeries.NARUTO,
        rarity: Rarity.LEGENDARY,
        stats: {
            hp: 130,
            attack: 35,
            defense: 18,
            speed: 28
        },
        ability: {
            name: 'Chidori',
            description: 'Lightning blade technique',
            damage: 70,
            cooldown: 3
        }
    },
    {
        id: 'sakura',
        name: 'Sakura Haruno',
        series: AnimeeSeries.NARUTO,
        rarity: Rarity.EPIC,
        stats: {
            hp: 110,
            attack: 24,
            defense: 20,
            speed: 18
        },
        ability: {
            name: 'Cherry Blossom Impact',
            description: 'Superhuman strength punch',
            damage: 48,
            cooldown: 2
        }
    },
    {
        id: 'kakashi',
        name: 'Kakashi Hatake',
        series: AnimeeSeries.NARUTO,
        rarity: Rarity.EPIC,
        stats: {
            hp: 125,
            attack: 29,
            defense: 21,
            speed: 26
        },
        ability: {
            name: 'Lightning Blade',
            description: 'Copy ninja\'s signature move',
            damage: 55,
            cooldown: 3
        }
    },

    // One Piece Characters
    {
        id: 'luffy',
        name: 'Monkey D. Luffy',
        series: AnimeeSeries.ONE_PIECE,
        rarity: Rarity.LEGENDARY,
        stats: {
            hp: 160,
            attack: 33,
            defense: 19,
            speed: 23
        },
        ability: {
            name: 'Gum-Gum Red Hawk',
            description: 'Flaming rubber punch',
            damage: 68,
            cooldown: 3
        }
    },
    {
        id: 'zoro',
        name: 'Roronoa Zoro',
        series: AnimeeSeries.ONE_PIECE,
        rarity: Rarity.EPIC,
        stats: {
            hp: 135,
            attack: 31,
            defense: 23,
            speed: 21
        },
        ability: {
            name: 'Three Sword Style: Oni Giri',
            description: 'Three sword demon slash',
            damage: 58,
            cooldown: 3
        }
    },
    {
        id: 'sanji',
        name: 'Sanji',
        series: AnimeeSeries.ONE_PIECE,
        rarity: Rarity.RARE,
        stats: {
            hp: 115,
            attack: 26,
            defense: 17,
            speed: 27
        },
        ability: {
            name: 'Diable Jambe',
            description: 'Flaming kick technique',
            damage: 46,
            cooldown: 2
        }
    },
    {
        id: 'nami',
        name: 'Nami',
        series: AnimeeSeries.ONE_PIECE,
        rarity: Rarity.RARE,
        stats: {
            hp: 95,
            attack: 22,
            defense: 14,
            speed: 25
        },
        ability: {
            name: 'Thunderbolt Tempo',
            description: 'Weather-based lightning attack',
            damage: 40,
            cooldown: 2
        }
    }
];

export function getCharacterById(id: string): Character | undefined {
    return CHARACTERS.find(char => char.id === id);
}

export function getRandomCharacter(): Character {
    const rand = Math.random();
    let filteredCharacters: Character[];

    // Rarity weights: Common 50%, Rare 30%, Epic 15%, Legendary 5%
    if (rand < 0.05) {
        filteredCharacters = CHARACTERS.filter(c => c.rarity === Rarity.LEGENDARY);
    } else if (rand < 0.20) {
        filteredCharacters = CHARACTERS.filter(c => c.rarity === Rarity.EPIC);
    } else if (rand < 0.50) {
        filteredCharacters = CHARACTERS.filter(c => c.rarity === Rarity.RARE);
    } else {
        filteredCharacters = CHARACTERS.filter(c => c.rarity === Rarity.COMMON);
        // If no common characters, fall back to rare
        if (filteredCharacters.length === 0) {
            filteredCharacters = CHARACTERS.filter(c => c.rarity === Rarity.RARE);
        }
    }

    return filteredCharacters[Math.floor(Math.random() * filteredCharacters.length)];
}
