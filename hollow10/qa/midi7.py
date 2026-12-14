"""Validate the shipped charts against the MIDI scores and package the radio album.

Run with Python and mido installed. The original project MIDI is optional when
running the checks from a standalone copy of the source bundle.
"""
import json
import zipfile
from hashlib import sha256
from pathlib import Path

import mido

root = Path(__file__).resolve().parents[1]
folder = root / 'score' / 'midi'
archive = root.parent / 'Hollow-Radio-MIDI.zip'
miner_digest = 'b0fddbb266acc789b7eddfeffd91098811c62ecf89ab107909cf56bf6613f64b'
locations = [
    'Possum Lanes and the Jubilee Pier wheel',
    'Hog Mountain and Cart Run',
    'Crumbs’ Diner and the Night Market',
    'Blackwater Lake and Saltwhistle Pier',
    'Starfall Observatory and Glow Putt',
    'Kite Bluff and the Hot Springs',
    'The title screen and Home',
    'Mine No. 1',
]


def audit(path, record, number):
    song = mido.MidiFile(path)
    original = number == 8
    ticks = song.ticks_per_beat
    assert song.type == 1 and ticks > 0 and song.length > 0, path
    assert len(song.tracks) == (5 if original else 6), path
    assert all(track and track[-1].type == 'end_of_track' for track in song.tracks), path
    if original:
        assert sha256(path.read_bytes()).hexdigest() == miner_digest
    else:
        assert record['url'] in next(m.text for m in song.tracks[0] if m.type == 'text')
        meter = next(m for m in song.tracks[0] if m.type == 'time_signature')
        assert (meter.numerator, meter.denominator) == ((7, 8) if number == 2 else (4, 4))
        tempo = next(m.tempo for m in song.tracks[0] if m.type == 'set_tempo')
        assert tempo == mido.bpm2tempo(record['bpm'])
    events, active, pedal = [], {}, set()
    tick = 0
    for msg in song.merged_track:
        assert msg.time >= 0
        tick += msg.time
        if msg.type == 'control_change' and msg.control == 64:
            (pedal.add if msg.value >= 64 else pedal.discard)(msg.channel)
        if msg.type not in ('note_on', 'note_off'):
            continue
        key = (msg.channel, msg.note)
        if msg.type == 'note_on' and msg.velocity > 0:
            assert key not in active, (path, 'overlap', tick, key)
            active[key] = tick, msg.velocity
        else:
            assert key in active, (path, 'orphan note off', tick, key)
            start, velocity = active.pop(key)
            assert start < tick, (path, 'empty note', tick, key)
            channel = {0: 0, 1: 4, 2: 2, 9: 9}[msg.channel] if original else msg.channel
            events.append((start, tick, msg.note, channel, 0 if original else velocity))
    assert not active and not pedal, (path, 'unreleased', active, pedal)
    expected = [(round(t*ticks), round((t+w)*ticks), pitch, ch, 0 if original else v)
                for t, pitch, w, v, ch in record['notes']]
    assert events and sorted(events) == sorted(expected), (path, 'chart mismatch')
    # The radio loop can omit trailing silence in an exported MIDI file.
    assert max(n[1] for n in expected) <= round(record['beats']*ticks)
    print(f'{path.name}  {song.length:.3f}s  {len(events)} notes  {len(song.tracks)} tracks  '
          f'{ticks} PPQ  {tick - round(record["beats"]*ticks)} tail ticks')
    return song.length, len(events)


def credits(records, lengths):
    lines = ['SMOOVE HOLLOW    •    HOLLOW RADIO', 'Eight instrumental MIDI scores', '',
             'In the game, choose “Auto by zone” to hear the music change as you travel.',
             'The stops below are a few places to hear each tune.', '',
             'Tracks 01–06 follow the six highest displayed view counts on the Songs',
             'page at https://smooveoffradio.com/ when this set was made. Track 07 is',
             'an extra pick from @boneGPT. The handles and view counts come from that',
             'listing. The track names are descriptive titles used in Smoove Hollow.', '']
    for i, (r, seconds, location) in enumerate(zip(records, lengths, locations), 1):
        minutes, seconds = divmod(round(seconds), 60)
        lines.extend([f'{i:02d}   {r["title"]}    ·    {minutes}m {seconds:02d}s',
                      f'     {location}'])
        if r.get('url'):
            lines.extend([f'     {r["artist"]}    ·    #{r["rank"]} by views    ·    {r["views"]} views',
                          '     ' + r['url']])
        else:
            lines.append('     Original miner theme MIDI from the Smoove Hollow project')
        lines.append('')
    lines.extend(['HOW THE SCORE WAS MADE', '',
                  'For the seven radio selections, Basic Pitch tracked notes and attacks.',
                  'Changes in energy across the frequency bands helped fit a pulse to the',
                  'recording. Each arrangement puts the strongest melodic lines over a',
                  'backing of bass, picked harmony, keys and percussion. Track 02 uses',
                  'a 7/8 meter. These transcriptions are approximate, especially where',
                  'several voices overlap. The game gives each arrangement its own sounds.', '',
                  'Track 08 preserves the original project file, including its tempo changes,',
                  'guitar picking and foot stomps. Every score is a Type 1 Standard MIDI',
                  'File. Open one in a sequencer to listen to the parts separately.', ''])
    return '\n'.join(lines)


def package():
    records = json.loads((root / 'src' / 'records.json').read_text(encoding='utf-8'))
    scores = sorted(folder.glob('*.mid'))
    assert len(scores) == len(records) == len(locations) == 8
    times, count = [], 0
    for i, (path, record) in enumerate(zip(scores, records), 1):
        assert path.name.startswith(f'{i:02d}-') and record['id'] == f'disc{i-1}'
        length, notes = audit(path, record, i)
        times.append(length)
        count += notes
    data = {p.name: p.read_bytes() for p in scores}
    data['credits.txt'] = credits(records, times).encode('utf-8')
    with zipfile.ZipFile(archive, 'w') as z:
        for name, content in data.items():
            info = zipfile.ZipInfo(name, (2026, 12, 13, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            z.writestr(info, content, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None and z.namelist() == list(data)
        assert all(z.read(key) == content for key, content in data.items())
    print(f'PASS  {count:,} notes  {sum(times):.3f}s  matched every pitch, start, end and channel')
    print('Zero dangling notes, orphan releases, held pedals or overlapping unisons.')
    print('Miner MIDI matches original SHA-256. All 9 ZIP entries checked byte for byte.')
    print(archive.name, archive.stat().st_size, 'bytes', sha256(archive.read_bytes()).hexdigest())


if __name__ == '__main__':
    package()
