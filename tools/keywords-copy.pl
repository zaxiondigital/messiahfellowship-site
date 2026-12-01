#!/usr/bin/perl
# Works the pastor's search keywords (Dec 2026) into existing page copy, titles and
# descriptions. Text-only changes to existing nodes, made identically in the app
# bundle and the prerendered pages so hydration stays in sync. Safe to re-run.
use strict; use warnings;

my $JS = (glob('main-*.js'))[0];
my @edits = (
  # [files, old, new]
  [[$JS, 'index.html'],
   ' We are a welcoming community where prayer is central,',
   ' We are a welcoming, Bible-believing community where prayer is central,'],
  [[$JS, 'index.html'],
   'every life has purpose in God. ',
   'every life has purpose in God. Whether you live near Autonagar, Benz Circle or Ramavarappadu, or are new to Vijayawada, you and your family are welcome to worship with us. All our services are in Telugu. '],
  [[$JS, 'prayer/index.html'],
   'believing that God hears and answers.',
   "believing that God hears and answers. Our pastors also offer healing prayer and Christian counselling, and everyone is welcome at our weekly prayer meetings: Family Prayer on Fridays at 6:30 PM and Men\x{2019}s Morning Prayer on Wednesdays at 5:00 AM."],
  [['index.html'],
   'Messiah Fellowship is a Full Gospel, Pentecostal church in Vijayawada. Sunday worship services at 8:00 AM, 10:30 AM and 6:00 PM. Call 9494 7676 33.',
   'Messiah Fellowship is a Full Gospel, Pentecostal church in Vijayawada near Autonagar Gate. Telugu Sunday worship at 8:00 AM, 10:30 AM and 6:00 PM, plus weekly prayer meetings. Call 9494 7676 33.'],
  [['contact/index.html'],
   'Contact Messiah Fellowship church in Vijayawada. Find our address, service times, phone number 9494 7676 33 and directions.',
   'Contact Messiah Fellowship church on 100 Feet Road near Autonagar Gate, Vijayawada, close to Benz Circle and Ramavarappadu. Find service times, phone number 9494 7676 33 and directions.'],
  [['prayer/index.html'],
   'Send your prayer request to the Messiah Fellowship Global Prayer Tower. Our team prays for you.',
   'Send your prayer request to the Messiah Fellowship Global Prayer Tower in Vijayawada, open 7 AM to 7 PM every day. Healing prayer, Christian counselling and weekly prayer meetings.'],
  [['prayer/index.html'],
   'Global Prayer Tower | Messiah Fellowship<',
   'Prayer Tower &amp; Healing Prayer | Messiah Fellowship Vijayawada<'],
  [['prayer/index.html'],
   'content="Global Prayer Tower | Messiah Fellowship"',
   'content="Prayer Tower &amp; Healing Prayer | Messiah Fellowship Vijayawada"'],
  [['nav-menu.js'],
   "'prayer': 'Global Prayer Tower | Messiah Fellowship'",
   "'prayer': 'Prayer Tower & Healing Prayer | Messiah Fellowship Vijayawada'"],
);

binmode STDOUT, ':utf8';
for my $e (@edits) {
  my ($files, $old, $new) = @$e;
  for my $f (@$files) {
    open my $in, '<:raw:encoding(UTF-8)', $f or die "$f: $!";
    local $/; my $s = <$in>; close $in;
    if (index($s, $new) >= 0) { print "already: $f\n"; next; }
    my $n = () = $s =~ /\Q$old\E/g;
    die "no match in $f for: $old\n" unless $n >= 1;   # meta tags repeat in og:*
    $s =~ s/\Q$old\E/$new/g;
    open my $out, '>:raw:encoding(UTF-8)', $f or die "$f: $!";
    print $out $s; close $out;
    print "updated: $f\n";
  }
}
