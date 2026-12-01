#!/usr/bin/perl
# Second keyword pass (Dec 2026): Protestant, Spirit-filled worship, Bible-based
# preaching, Bible study, and a Telugu paragraph on the home page.
# Text-only edits to existing nodes, identical in the app bundle and the prerendered
# home page so hydration stays in sync. The Telugu paragraph lives in the same text
# node as the paragraph before it, separated by a blank line that footer/spacing CSS
# shows via white-space: pre-line (no new elements). Safe to re-run.
use strict; use warnings; use utf8;

my $JS = (glob('main-*.js'))[0];
my $TE = 'మెస్సియ ఫెలోషిప్ విజయవాడలో ఆటోనగర్ గేట్ దగ్గర ఉన్న పెంతెకోస్తు క్రైస్తవ సంఘము (చర్చి). '
       . 'ప్రతి ఆదివారం ఉదయం 8:00, 10:30 మరియు సాయంత్రం 6:00 గంటలకు తెలుగులో ఆరాధన జరుగుతుంది. '
       . 'ప్రతి శుక్రవారం సాయంత్రం 6:30 గంటలకు కుటుంబ ప్రార్థనలు జరుగుతాయి, మరియు ప్రతిరోజు ఉదయం 7 నుండి సాయంత్రం 7 గంటల వరకు ప్రార్థనా మందిరం తెరిచి ఉంటుంది. '
       . 'మీ కుటుంబంతో కలిసి రండి, మీకు స్వాగతం!';

my @edits = (
  # [file, old, new]
  (map { [$_, ' At Messiah Fellowship, our desire',
              ' At Messiah Fellowship, a Protestant, Full Gospel Pentecostal church in Vijayawada, our desire'] } $JS, 'index.html'),
  (map { [$_, 'and the Holy Spirit leads. Our heart',
              'and the Holy Spirit leads. Every Sunday we gather for powerful, Spirit-filled worship and Bible-based preaching, and through the week we meet for prayer meetings and Bible study. Our heart'] } $JS, 'index.html'),
  # JS source needs the escape sequence; the HTML gets real line breaks
  [$JS,         'All our services are in Telugu. ', "All our services are in Telugu.\\n\\n$TE "],
  ['index.html', 'All our services are in Telugu. ', "All our services are in Telugu.\n\n$TE "],
);

binmode STDOUT, ':utf8';
for my $e (@edits) {
  my ($f, $old, $new) = @$e;
  open my $in, '<:raw:encoding(UTF-8)', $f or die "$f: $!";
  local $/; my $s = <$in>; close $in;
  if (index($s, $new) >= 0) { print "already: $f\n"; next; }
  my $n = () = $s =~ /\Q$old\E/g;
  die "expected 1 match in $f, found $n for: $old\n" unless $n == 1;
  $s =~ s/\Q$old\E/$new/;
  open my $out, '>:raw:encoding(UTF-8)', $f or die "$f: $!";
  print $out $s; close $out;
  print "updated: $f\n";
}
