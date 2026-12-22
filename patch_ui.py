import re
s = open('ui_data.py').read()
old_code = """        code=[["const", " room = "], ["yjs", ".doc('collab')"], ["", ";"], ["// both cursors move in real time", ""]],"""
new_code = """        code=[["import", " * as Y from 'yjs'"], ["const", " doc = "], ["new", " Y.Doc()"], ["const", " room = doc.getMap('code')"], ["", ""], ["// two cursors, one document", ""], ["room", ".set('file', buffer)"], ["", "// synced in 40ms"], ["console", ".log('peers', 2)"], ["", ""]],"""
assert old_code in s
s = s.replace(old_code, new_code)

old_dm = """    'DocuMind': dict(
        kind='editor', brand='DocuMind', accent='#14b8a6', bg='#0b1418', ink='#eafffb',
        nav=['lease.pdf'], title='Ask the document', sub='Answer with sources',
        code=[['Q', ' When does the lease end?'], ['A', ' 31 March 2027, clause 4.2'], ['', ' p.7 · p.12']],
        cta='Ask'),"""
new_dm = """    'DocuMind': dict(
        kind='chat', brand='DocuMind', accent='#14b8a6', bg='#0b1418', ink='#eafffb',
        nav=['lease.pdf'], title='lease.pdf - 24 pages', sub='3 sources',
        msgs=[['me', 'When does the lease end?'], ['them', '31 March 2027, clause 4.2'], ['me', 'And the notice period?'], ['them', '60 days before the end date, clause 4.5']],
        placeholder='Ask the document'),"""
assert old_dm in s
s = s.replace(old_dm, new_dm)
open('ui_data.py', 'w').write(s)
print('updated ui_data.py')
