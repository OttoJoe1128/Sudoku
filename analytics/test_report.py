import datetime
import unittest
from unittest.mock import patch
import report

class Dashboard(unittest.TestCase):
    def test_empty(self):
        self.assertIn('Ölçüm bulunamadı',report.render([]))

    def test_aggregates(self):
        rows=[dict(section=k,day='2026-12-01',segment='<x>',n=100,x=42,y=500,z=60) for k in report.LABELS]
        html=report.render(rows)
        self.assertEqual(html.count('<details'),len(rows))
        self.assertNotIn('<x>',html)
        self.assertEqual(len(report.warnings(rows)),2)
        for row in rows:
            row['n']=29
        self.assertEqual(report.warnings(rows),[])

    @patch('report.subprocess.run')
    def test_read_only_dry_run(self,run):
        self.assertRaises(ValueError,report.query,'arbitrary',datetime.date.today(),True)
        report.query('analytics_123',datetime.date(2026,12,21),True)
        args=run.call_args
        self.assertIn('--dry_run',args.args[0])
        self.assertIn('--maximum_bytes_billed=1000000000',args.args[0])
        self.assertIn('sudokumap.analytics_123.events_*',args.kwargs['input'])
        self.assertNotIn('DATASET_ID',args.kwargs['input'])

    @patch('report.subprocess.run')
    def test_web(self,run):
        report.query('analytics_123',datetime.date(2026,12,21),True,'WEB')
        self.assertIn('--parameter=platform:STRING:WEB',run.call_args.args[0])
        self.assertIn('--location=EU',run.call_args.args[0])
        self.assertIn('first_visit',run.call_args.kwargs['input'])
        self.assertIn('SUDOKUMAP / WEB',report.render([], 'WEB'))
        self.assertRaises(ValueError,report.query,'analytics_123',datetime.date.today(),True,'*')

if __name__=='__main__':
    unittest.main()
