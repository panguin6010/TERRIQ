-- On 1 January 2027, 16 municipalities became part of others (src/search/mergers.ts). Their plots are loaded again under
-- the municipality of today, and only then can they take their old ids, so the former municipalities make room.
-- What people saved stays. It only moves to the new number.
do $$
declare
  merger record;
begin
  for merger in select * from (values
    (703, 718), (707, 718), (1056, 1069), (5436, 5428), (5437, 5428), (5669, 5675), (5871, 5940), (5872, 5940), (5873, 5940),
    (5919, 5941), (5930, 5941), (6052, 6078), (6057, 6078), (6061, 6078), (6281, 6297), (6004, 6297)) as list (old, new)
  loop
    update terriq.shortlist set bfs = merger.new where bfs = merger.old;
    delete from terriq.municipalities where bfs = merger.old;
  end loop;
end $$;
