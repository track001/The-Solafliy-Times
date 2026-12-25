import unittest
from scripts.garage_bulk import parse_rows
class GarageBulkTest(unittest.TestCase):
 def test_aggregates_and_excludes_private_fields(self):
  row=['']*49
  row[0]='42';row[1]='123456';row[3]='Toyota';row[4]='4Runner';row[5]='2008';row[11]='BRAKES';row[14]='SECRET_VIN';row[19]='PRIVATE narrative';row[45]='V'
  duplicate=row.copy();duplicate[0]='43'
  another=row.copy();another[11]='ENGINE'
  r=parse_rows('complaints',[row,duplicate,another])
  self.assertEqual(r['2008|toyota|4runner']['total'],1)
  self.assertEqual(len(r['2008|toyota|4runner']['rows']),2)
  self.assertNotIn('SECRET',str(r));self.assertNotIn('PRIVATE',str(r))
 def test_recall_campaign_dedupe(self):
  row=['']*24
  row[1]='TEST';row[2]='Toyota';row[3]='4Runner';row[4]='2008';row[6]='BRAKES';row[10]='V';row[19]='Summary';row[21]='Remedy'
  result=parse_rows('recalls',[row,row])
  self.assertEqual(result['2008|toyota|4runner']['total'],1)
 def test_epa_exact_year_model(self):
  r=parse_rows('epa',[{'year':'2008','make':'Toyota','baseModel':'4Runner','model':'4Runner 4WD','id':'123','fuelType':'Regular','comb08':'17'}])
  self.assertEqual(r['2008|toyota|4runner']['options'][0]['spec']['comb08'],'17')
  self.assertNotIn('2009|toyota|4runner',r)
