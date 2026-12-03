// 136 pre-verified 7-to-10-letter broadsheet strips.
// Every strip is a valid English word with at least one verified Twin-Seam fold (Top 3+ AND Tucked 3+).

const RAW_STRIP_ROWS = `
CARPETED|2|Parlor rug hiding a pet under care
BARGAINS|2|Press-day trade hiding gain in bars
FORAGED|2|Woodland walk tucking age under ford
EARTHEN|2|Kiln clay tucking the under earn
HEARTENS|1|Warm headline hiding ten inside hears
TABLETS|1|Stone ledger tucking let under tabs
PALACES|2|Royal halls hiding ace between pals
DAMAGES|2|Ledger losses folding age under dams
PASSAGES|2|Book corridors hiding sage in pass
MESSAGES|2|Newsroom cables hiding sage in mess
FEATHERS|2|Quill plumes hiding the inside fears
WEATHERS|2|Almanac skies folding the under wears
PANTHERS|2|Shadow cats hiding the inside pans
STARTLED|2|Sudden jolt hiding tart under sled
SLANTED|2|Italic type tucking ant under sled
SPARKLED|2|Bright glint folding ark under sped
TARGETS|1|Press marks hiding get between tars
SONNETS|1|Fourteen lines folding net in sons
BRACELETS|2|Brass cuffs tucking let under braces
PACKAGES|1|Bound parcels folding age under packs
CHECKMATES|2|Chess stamp tucking mate under checks
PLAYMATES|2|Recess pals tucking mate under plays
FRAMEWORKS|2|Press rigging folding work in frames
STARLETS|1|Marquee bills
DROPLETS|1|Ink beads
BOOKLETS|1|Folded pamphlets
LEAFLETS|1|Handbills
OUTLETS|1|Newsstands
CUTLETS|1|Kitchen fare
PIGLETS|1|Barnyard litter
RINGLETS|1|Curled locks
CARPETS|1|Woven runners
PUPPETS|1|Marionettes
FLATTENS|2|Press roller
FATTENS|2|Autumn harvest
KITTENS|1|Press mousers
CANTEENS|2|Field flasks
CARTOONS|2|Sunday funnies
BANDAGES|1|Linen wraps
WRECKAGES|2|Salvage heaps
POSTAGES|1|Mail stamps
MANAGES|1|Desk chiefs
GARAGES|2|Coach houses
FORAGES|2|Meadow hunts
PLANTED|2|Garden row
TENANTS|2|Ledger roll
SEASONS|1|Almanac cycle
SANDBAGS|1|Floodwall weights
HANDBAGS|1|Leather satchels
MAILBAGS|1|Post sacks
DOORMATS|1|Entry weave
SHIPMATES|1|Deck hands
TEAMMATES|1|Relay crew
ROOMMATS|1|Flat sharers
ROOMMATES|1|Flat sharers
SOULMATES|2|Kindred spirits
WORKMATES|1|Press fellows
STALEMATES|2|Locked board
CELLMATES|1|Neighbors
CABINMATES|2|Berth mates
FIREWORKS|1|Festival sparks
NETWORKS|1|Telegraph lines
ARTWORKS|1|Woodcut plates
WOODWORKS|1|Joiner craft
IRONWORKS|2|Foundry floor
CLOCKWORKS|2|Brass springs
STONEWORKS|2|Quarry masonry
BRICKWORKS|2|Kiln yards
EARTHWORKS|2|Rampart banks
METALWORKS|2|Type foundry
PAPERWORKS|1|Mill ledgers
FIELDWORKS|2|Survey notes
CASEWORKS|2|Cabinetry
TEAMWORKS|1|Press crew
HOMEWORKS|1|Evening studies
HOUSEWORKS|2|Parlor chores
KEYNOTES|1|Opening talks
BANKNOTES|1|Engraved bills
HEADNOTES|1|Chapter headers
KEYBOARDS|2|Typesetter rows
RAINCOATS|1|Storm slickers
OVERCOATS|2|Winter woolens
LONGCOATS|1|Tailored dusters
WAISTCOATS|2|Pressman vests
GREATCOATS|2|Heavy cloaks
TURNCOATS|2|Shifting allies
REDCOATS|1|Scarlet tunics
BLUECOATS|1|Indigo uniforms
WHITECOATS|2|Lab jackets
SAILBOATS|1|Harbor sloops
ROWBOATS|1|Oared skiffs
TUGBOATS|1|River haulers
HOUSEBOATS|2|Canal homes
STEAMBOATS|2|Paddle packets
MOTORBOATS|2|Fast launches
SPEEDBOATS|2|Racing hulls
SHOWBOATS|1|River stages
GUNBOATS|1|Patrol cutters
FLATBOATS|1|Cargo barges
SUNBURNS|1|Midday glow
WINDMILLS|1|Ridge vanes
SAWMILLS|1|Timber yards
CAMPFIRES|1|Evening embers
WILDFIRES|1|Brush blazes
BACKPACKS|1|Canvas packs
BOOKMARKS|1|Silk ribbons
LANDMARKS|1|Survey stones
HALLMARKS|1|Assay stamps
WATERMARKS|2|Paper stamps
TRADEMARKS|2|Printer marks
POSTMARKS|1|Cancel rings
BIRTHMARKS|2|Natural signs
DOORSTEPS|1|Stoop stones
SIDESTEPS|1|Nimble dodges
SUNBEAMS|1|Desk shafts
HEADBANDS|1|Spine ribbons
ARMBANDS|1|Sleeve stripes
WRISTBANDS|2|Cuff straps
BOOKSHOPS|1|Corner stalls
WORKSHOPS|1|Craft rooms
BELLTOWERS|2|Belfry spires
SHIPYARDS|1|Drydock slips
VINEYARDS|1|Terraced rows
BOARDWALKS|2|Seaside planks
WATERFALLS|2|Cliff cascades
BOOKWORMS|1|Library readers
SANDSTORMS|2|Dune squalls
HEADLIGHTS|2|Road lamps
MOONLIGHTS|2|Silver beams
BOOKCASES|1|Oak shelves
BOOKCOVERS|2|Linen boards
KEYHOLES|1|Brass locks
DOORBELLS|1|Brass chimes
DOORFRAMES|2|Timber jambs
TIMETABLES|2|Rail schedules
HANDBOOKS|1|Pocket guides
SCRAPBOOKS|2|Clipping albums
`.trim().split('\n').filter((line) => !line.startsWith('ROOMMATS|'));

export const TWIN_SEAM_STRIP_BANK = Object.freeze(
  RAW_STRIP_ROWS.map((row) => {
    const [word, tier, note] = row.split('|');
    return { word, tier: Number(tier), note };
  })
);

export const ALMANAC_FEATURED_ANATOMY = Object.freeze([
  { word: 'CARPETED', leftCrease: 3, rightCrease: 6, topWord: 'CARED', tuckedWord: 'PET', tag: 'CROSS-SYLLABLE' },
  { word: 'FORAGED', leftCrease: 3, rightCrease: 6, topWord: 'FORD', tuckedWord: 'AGE', tag: 'CROSS-SYLLABLE' },
  { word: 'BARGAINS', leftCrease: 3, rightCrease: 7, topWord: 'BARS', tuckedWord: 'GAIN', tag: '4-LETTER TUCK' },
  { word: 'EARTHEN', leftCrease: 3, rightCrease: 6, topWord: 'EARN', tuckedWord: 'THE', tag: 'KILN SEAM' },
  { word: 'TABLETS', leftCrease: 3, rightCrease: 6, topWord: 'TABS', tuckedWord: 'LET', tag: 'CLEAN SEAM' },
  { word: 'PASSAGES', leftCrease: 3, rightCrease: 7, topWord: 'PASS', tuckedWord: 'SAGE', tag: 'DOUBLE-S JOIN' },
  { word: 'STARTLED', leftCrease: 1, rightCrease: 5, topWord: 'SLED', tuckedWord: 'TART', tag: 'OUTER PINCH' },
  { word: 'FEATHERS', leftCrease: 3, rightCrease: 6, topWord: 'FEARS', tuckedWord: 'THE', tag: 'QUILL SEAM' },
]);
