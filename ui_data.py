import json

# Per-project designed screen: kind + real palette + short copy.
# kind: landing | dashboard | store | chat | checkout | editor
UI = {
    'PayFlow — payment gateway integration': dict(
        kind='checkout', brand='PayFlow', accent='#7c6bff', bg='#0b0b14', ink='#ffffff',
        nav=['Shop', 'Orders'], title='Order #4821', sub='Paid with card',
        rows=[['Espresso machine', '$79.00'], ['Shipping', '$0.00']], total='$79.00',
        cta='Pay $79.00', badge='SECURE'),
    'FitPower': dict(
        kind='landing', brand='FITPOWER', accent='#ff5a1f', bg='#0b0b0d', ink='#ffffff',
        nav=['Programs', 'Nutrition', 'Coach'], title='Train smarter.', sub='A plan built from your own profile, not a template.',
        cta='Start free', cards=[['Exercise library', '320 moves'], ['Nutrition', 'Macros'], ['AI plan', '12 weeks']]),
    'Nile & Ember Restaurant': dict(
        kind='landing', brand='NILE & EMBER', accent='#e0a45c', bg='#120e0b', ink='#fff6ec',
        nav=['Menu', 'Book', 'Visit'], title='Charcoal, garlic and good bread.', sub='Order for pickup, or book a table in two taps.',
        cta='Order now', cards=[['Grilled lamb', '$18'], ['Smoked aubergine', '$9'], ['Table for 4', '19:30']]),
    'OS Store': dict(
        kind='store', brand='OS STORE', accent='#1f6f4a', bg='#f7f5f0', ink='#11160f',
        nav=['Shop', 'Deals'], title='Good gear, honest prices', cta='Add to cart', badge='2',
        items=[['Desk lamp', '$34'], ['Chair', '$189'], ['Keyboard', '$72'], ['Notebook', '$12']]),
    'PulseChat': dict(
        kind='chat', brand='PulseChat', accent='#4d7cff', bg='#0e1020', ink='#ffffff',
        nav=['Team'], title='Design room', sub='3 online',
        msgs=[['them', 'Call is up, join when ready'], ['me', 'Two minutes'], ['them', 'Sharing the screen now'], ['me', 'Got it']],
        placeholder='Message the room'),
    'BidWave': dict(
        kind='store', brand='BIDWAVE', accent='#f5a524', bg='#0f0d14', ink='#ffffff',
        nav=['Live', 'My bids'], title='Auction ends in 04:12', cta='Place a bid', badge='LIVE',
        items=[['Vintage lens', '$240'], ['Signed print', '$95'], ['Camera body', '$410'], ['Tripod', '$38']]),
    'CodeSync': dict(
        kind='editor', brand='CodeSync', accent='#22d3ee', bg='#0d1117', ink='#e6edf3',
        nav=['room: k7f2'], title='collab.js', sub='2 online',
        code=[["import", " * as Y from 'yjs'"], ["const", " doc = "], ["new", " Y.Doc()"], ["const", " room = doc.getMap('code')"], ["", ""], ["// two cursors, one document", ""], ["room", ".set('file', buffer)"], ["", "// synced in 40ms"], ["console", ".log('peers', 2)"], ["", ""]],
        cta='Run'),
    'DocuMind': dict(
        kind='chat', brand='DocuMind', accent='#14b8a6', bg='#0b1418', ink='#eafffb',
        nav=['lease.pdf'], title='lease.pdf - 24 pages', sub='3 sources',
        msgs=[['me', 'When does the lease end?'], ['them', '31 March 2027, clause 4.2'], ['me', 'And the notice period?'], ['them', '60 days before the end date, clause 4.5']],
        placeholder='Ask the document'),
    'LiveWave': dict(
        kind='chat', brand='LiveWave', accent='#ff2d78', bg='#12060f', ink='#ffffff',
        nav=['Studio'], title='Live · 1.2k watching', sub='Room K7F2',
        msgs=[['them', 'Sent a gift'], ['them', 'This build is unreal'], ['me', 'Thanks for the gift'], ['them', 'Following now']],
        placeholder='Say something'),
    'TeamFlow': dict(
        kind='dashboard', brand='TeamFlow', accent='#6366f1', bg='#0e1119', ink='#ffffff',
        nav=['Board', 'Members', 'Activity'], title='Sprint board',
        kpis=[['24', 'open'], ['7', 'due today'], ['3', 'overdue']],
        cols=[['Backlog', 3], ['In progress', 2], ['Done', 4]]),
    'NurseLink': dict(
        kind='landing', brand='NURSE LINK', accent='#10b981', bg='#f4fbf8', ink='#0c2a20',
        nav=['Nurses', 'Bookings'], title='A vetted nurse at your door.', sub='Verified, rated, and booked in minutes.',
        cta='Book a visit', cards=[['Home visit', 'from 250 EGP'], ['Post-op care', 'same day'], ['Elderly care', 'weekly']]),
    'SalesQA': dict(
        kind='dashboard', brand='SalesQA', accent='#2563eb', bg='#0b1220', ink='#ffffff',
        nav=['Overview', 'Calls', 'Reports'], title='Team score',
        kpis=[['86', 'avg score'], ['142', 'calls'], ['9', 'flagged']],
        cols=[['Week 1', 6], ['Week 2', 8], ['Week 3', 5]]),
    'AgriCore — Farm Management System': dict(
        kind='dashboard', brand='AGRI CORE', accent='#22c55e', bg='#f7faf5', ink='#12251a',
        nav=['Farm', 'Stock', 'Payroll'], title='Season overview',
        kpis=[['12', 'fields'], ['4', 'low stock'], ['38', 'workers']],
        cols=[['Wheat', 7], ['Clover', 4], ['Citrus', 3]]),
    'شحنة (Game Top-Up Store)': dict(
        kind='store', brand='SH7NA', accent='#a855f7', bg='#0c0714', ink='#ffffff',
        nav=['Games', 'Orders'], title='Top up in seconds', cta='Top up', badge='3',
        items=[['PUBG 660 UC', '120 EGP'], ['Free Fire', '95 EGP'], ['Steam', '500 EGP'], ['Roblox', '80 EGP']]),
}

c = json.load(open('content.json'))
for p in c['projects']['items']:
    ui = UI.get(p['title'])
    if not ui:
        print('MISSING', p['title'])
        continue
    p['ui'] = ui
json.dump(c, open('content.json', 'w'), ensure_ascii=False, indent=2)
print('ui data added to', len(UI), 'projects')
