"""Regenerate reference calendar and scripts from the curated launch concepts.
Run from social-tiktok/: python3 build-content.py. Does not modify browser data.
"""
from pathlib import Path
from datetime import date, timedelta
import csv, json
ROOT = Path(__file__).resolve().parent
# title, pillar, hook, format, main message, caption, CTA
ideas = [
    ('AI on the dispatcher’s side',
     'Brand awareness',
     'Where should AI help dispatchers?',
     'Angel to camera with two paper concept cards',
     'Angel explains how ProfitLane aims to put AI on the dispatcher’s side of a broker conversation. '
     'Lead with proposed AI system tracking for identifying logistics companies that use AI in broker '
     'communications, then introduce the proposed 1–100 load recommendation. The dispatcher decides how to proceed.',
     'In development. Angel explains why ProfitLane is exploring AI system tracking and load recommendations for dispatchers.',
     'Follow @profitlane.dispatch and tell Angel when you’d want a person on the other end.'),
    ('Your first call is to the truck',
     'Engagement',
     'What do you confirm with the driver first?',
     'Quick poll with three cards',
     'Ask viewers how they confirm the truck’s empty location, ready time and equipment before searching for '
     'loads.',
     'Before the search, get clear on where and when the truck is ready.',
     'Which detail do you confirm first?'),
    ('Why deadhead belongs in a load score',
     'Education',
     'Would your load score count deadhead?',
     'Angel’s tabletop route and calculator reveal',
     'Angel shows why he wants pre-pickup deadhead included in the proposed 1–100 load recommendation. '
     'In the illustrative calculation, $1,200 across 500 loaded miles is $2.40 per loaded mile. '
     'With 100 deadhead miles, it’s $2.00 per total mile through delivery.',
     'Illustrative calculation. Angel shows why empty miles matter to the load recommendation concept. In development.',
     'Save the total-miles check and tell Angel what else you’d want to see alongside a score.'),
    ('Can this truck haul it?',
     'Industry tips',
     'Pallet count is only one part of the fit check.',
     'Fast equipment checklist',
     'Confirm equipment type, dimensions, weight, pallet count and any loading requirements with the broker and '
     'driver. Use a blank checklist on camera.',
     'A quick fit check can surface questions before the truck heads to pickup.',
     'What requirement do you always double-check?'),
    ('Where the load payment goes',
     'Education',
     'Twelve hundred. How much stays?',
     'Hands-only expense-card reveal',
     'Use an illustrative worksheet to subtract fuel, tolls and other allocated operating costs. Explain what a '
     'partial remainder represents and check for missing or double-counted costs.',
     'Illustrative amounts. Give each expense its own line before estimating what’s left.',
     'Which expense would you add to the worksheet?'),
    ('Who pays the lumper?',
     'Industry tips',
     'Who’s paying for unloading?',
     'Receipt-envelope reveal using blank props',
     'Explain what to confirm when a facility uses a paid unloading service. Ask who pays upfront, whether '
     'reimbursement is available, and what approval and receipt are required.',
     'Get the unloading payment process in writing before the delivery.',
     'Save the three questions for your next check-in.'),
    ('The two-word ETA',
     'Engagement',
     '“Almost there” leaves the desk guessing.',
     'Text-overlay gag followed by a quick tip',
     'Turn “almost there” into a useful update with an ETA, time zone and any delay that could affect the '
     'appointment. Use generic text cards.',
     'A useful ETA gives the next person something to plan around.',
     'What belongs in every ETA update?'),
    ('Angel’s first questions for a new dispatcher',
     'Brand awareness',
     'What should a new dispatcher ask first?',
     'Client-to-client founder Q&A at the desk',
     'Ask Angel what he’d have a newer dispatcher confirm before committing a truck. Invite him to describe his '
     'trucking background in his own words and connect his answer to ProfitLane’s purpose.',
     'Angel talks through what he wants newer dispatchers to have in front of them when they review a load.',
     'What would you ask Angel if you were booking your first load?'),
    ('Know your floor before you dial',
     'Industry tips',
     'What’s the lowest rate you’re authorized to discuss?',
     'Notebook checklist before a broker call',
     'Review total miles, expenses and time, then confirm the carrier’s minimum and your negotiating authority. '
     'Keep the dollar field blank.',
     'Have your reason and your floor ready before the call.',
     'Save the prep list for your next rate conversation.'),
    ('Fuel math you can check',
     'Education',
     'How many gallons is this?',
     'Desk-side route and fuel-token demonstration',
     'Estimate gallons with total miles divided by expected MPG, then multiply by the assumed diesel price. Show '
     'how changing the price changes the estimate.',
     'Illustrative fuel inputs. Keep miles, MPG and price per gallon visible as you work.',
     'Save the formula and check the assumptions against your truck and route.'),
    ('What changes your fuel estimate?',
     'Engagement',
     'Which MPG would you use for this truck?',
     'Input-card quick cuts',
     'Ask how viewers adjust their estimate for load weight, terrain and idling. Encourage them to start with the '
     'truck’s own fuel history and use route-relevant diesel prices.',
     'A fuel estimate starts with the truck doing the work.',
     'Which condition changes your estimate the most?'),
    ('What would go into a load score?',
     'Product concept',
     'What would you want a load score to consider?',
     'Angel-led input-card ranking',
     'Explain Angel’s proposed 1–100 recommendation tool for newer dispatchers. Invite viewers to rank load '
     'payment, pre-pickup deadhead, area diesel prices, pallet count and weight relative to distance. Show the '
     'range and inputs without assigning a score.',
     'In development. Angel shares the inputs he wants the proposed recommendation score to consider.',
     'Which input would you want to see next to the score?'),
    ('When you need a human answer',
     'Product concept',
     'What broker question needs a clear human reply?',
     'Casual founder Q&A with a question card',
     'Use appointment changes or exceptions to unload instructions as discussion prompts. Explain that Angel’s '
     'proposed AI system tracking is intended to help dispatchers identify logistics companies using AI in broker '
     'communications and decide whom to work with. Its method, accuracy and availability remain unverified.',
     'In development. Angel wants to discuss where automated broker communication makes the job harder.',
     'What question would you want a person to answer directly?'),
    ('Which check comes first?',
     'Engagement',
     'Truck fit, pickup time or rate. Which check do you make first?',
     'Swipe-style poll with three cards',
     'Invite dispatchers to share the order they use and how it changes when a truck’s ready time or equipment '
     'limits the options.',
     'What’s your first filter when the truck comes empty?',
     'Comment with your first check and why.'),
    ('Ask before you counter',
     'Industry tips',
     'Before you counter, ask this.',
     'Direct-to-camera talk track with margin notes',
     'Give broker-call wording for confirming appointment windows, freight requirements and written accessorial '
     'terms. Show how to tie a counter to route or timing constraints and the carrier’s approved floor.',
     'Start the counter with the miles and time you need the rate to cover.',
     'Save the questions or add one you use on broker calls.'),
    ('An appointment is part of the load',
     'Education',
     'Can the driver make that delivery window?',
     'Side-by-side timeline cards',
     'Work backward from delivery. Confirm time zones, loading time, travel time and the driver’s available hours '
     'before committing. Leave the clock times blank.',
     'Work back from delivery before you promise a pickup.',
     'What appointment detail do you always confirm?'),
    ('Same pay, different deadhead',
     'Education',
     'A or B? Same payment.',
     'Split-screen route reveal with a viewer vote',
     'Use two labeled illustrative calculations to isolate deadhead. Then reveal what’s still needed to decide, '
     'including trip costs, appointment feasibility and where the truck will end up.',
     'Illustrative comparison. Same payment, different empty miles. What else would you check?',
     'Vote for the better revenue per total mile, then name the detail that could change your booking decision.'),
    ('When detention starts',
     'Industry tips',
     'The truck is waiting. What should you document?',
     'Pause-and-save checklist',
     'Ask when detention starts under the written terms, when the broker needs notice, and what proof they '
     'require. Show where to note arrival and release times.',
     'Waiting at the dock? Know when to notify the broker and what timestamps to keep.',
     'Save the checklist for the next long wait.'),
    ('Two questions behind ProfitLane',
     'Product concept',
     'Where would you want a second look?',
     'Overhead paper concept walkthrough',
     'Connect the proposed load score to offer review and the proposed AI system tracking to broker communication. '
     'Explain what Angel wants each idea to address using labeled paper cards with no outputs or company flags.',
     'In development. Two ProfitLane concepts for the work that happens before a dispatcher makes the call.',
     'Follow for development notes and tell us which idea you’d like Angel to explain next.'),
    ('When the rate confirmation changes',
     'Industry tips',
     'Would you catch the extra stop?',
     'Spot-the-difference using generic field cards',
     'Compare an agreed checklist with the written rate confirmation. Check pay, stops, appointments, equipment '
     'and extra-charge terms. Ask for corrections in writing before dispatching.',
     'Read the rate confirmation line by line before sending the truck.',
     'Which field do you check first?'),
    ('Delivery is only half the plan',
     'Engagement',
     'Where will the truck go after delivery?',
     'Map-free route sketch with a blank return leg',
     'Ask viewers how outbound freight availability, the next pickup or getting the driver home affects their read '
     'on the inbound offer.',
     'The delivery city sets up your next move.',
     'What makes you hesitate on a destination?'),
    ('What Angel confirms before saying yes',
     'Brand awareness',
     'What would make you pause before booking?',
     'Angel desk Q&A with an unanswered-field reveal',
     'Ask Angel how an unconfirmed appointment, additional cost or driver constraint changes the questions he’d '
     'ask. Connect his approach to his goal of supporting dispatcher judgment.',
     'Angel’s question for the dispatch desk. What still needs an answer before you commit the truck?',
     'What detail would make you pause?'),
    ('Give the driver a useful handoff',
     'Industry tips',
     'Could your driver check in with the details you sent?',
     'Screenshot-friendly checklist',
     'Show a blank handoff with pickup address, reference number, appointment and time zone, check-in instructions '
     'and who to contact for a problem.',
     'A clear driver handoff starts before the truck gets to the gate.',
     'Save it or add the detail you always send.'),
    ('When the truck is running late',
     'Industry tips',
     'The ETA slips. Who gets the first update?',
     'Jump-cut desk checklist with a sample message template',
     'Get a realistic ETA from the driver when safe, flag the affected appointment, let the broker know early and '
     'confirm any revised window in writing.',
     'A useful delay update says what changed, when the truck can arrive and what needs confirming.',
     'Save the update template for your next schedule change.'),
    ('What would make the score worth a look?',
     'Product concept',
     'What would you want explained next to a recommendation?',
     'Quick founder poll with three cards',
     'Ask whether viewers would want to see mileage assumptions, the diesel price used or missing details first. '
     'Frame it as feedback on Angel’s proposed concept.',
     'In development. What information would you need to judge a recommendation for yourself?',
     'Tell Angel what you’d need to see before you’d consider using it.'),
    ('Who pays if the load cancels?',
     'Engagement',
     'The truck is dispatched and the load cancels. Now what?',
     'Reply video or team FAQ with a checklist',
     'Use an actual audience question with permission if available. Otherwise introduce this as a team FAQ. '
     'Explain truck ordered not used (TONU) and what to check in the written terms, including eligibility, '
     'documentation and notice.',
     'When a load cancels, check TONU terms and keep the dispatch and cancellation records together.',
     'What would you like us to cover next about accessorials?'),
    ('Close the load without chasing paperwork',
     'Industry tips',
     'Can you find the signed proof of delivery?',
     'Desk reset with a three-tab folder',
     'Show a simple way to keep the signed proof of delivery, any exception notes, and applicable receipts or '
     'written approvals together for billing follow-up.',
     'Save the delivery paperwork while the details are fresh.',
     'What’s on your closeout checklist?'),
    ('What counts as a stop?',
     'Education',
     'Is that extra stop reflected in the offer?',
     'Paper route with removable stop cards',
     'Show how to verify the full stop sequence, windows, extra miles and any separately agreed stop pay before '
     'committing.',
     'Each stop affects the schedule. Confirm the full sequence before sending the truck.',
     'Which stop detail do you ask the broker to put in writing?'),
    ('Help shape ProfitLane’s next update',
     'Brand awareness',
     'Where does load review slow you down?',
     'Founder recap with a viewer choice',
     'Have Angel connect his two proposed concepts to the work they’re meant to support: evaluating offers and '
     'navigating broker communication. Ask where dispatchers want help first.',
     'ProfitLane is in development. Angel wants to hear which part of the dispatch day needs the most support.',
     'Follow @profitlane.dispatch for confirmed updates and tell us what you’d want to explore in a future demo.'),
    ('What would you put on a new dispatcher’s desk?',
     'Engagement',
     'One checklist for a new dispatcher. What goes on it?',
     'Pinboard vote with removable topic cards',
     'Offer three options: a pre-booking checklist, a broker-call prep sheet or a cost worksheet. Use real '
     'responses to plan the next batch.',
     'Pick the checklist you’d want a new dispatcher to have on day one.',
     'Vote for one and tell us which line belongs at the top.'),
]
post_days = {0,2,4,7,9,11,14,16,18,21,23,25,28}
activities = ['Publish' if i in post_days else ('Review & respond' if i % 7 in (5,6) else 'Prepare & engage') for i in range(30)]
tags = {'Education':'#ProfitLane #TruckDispatch #IndependentDispatcher #LoadPlanning','Industry tips':'#ProfitLane #DispatchTips #TruckDispatch #LoadPlanning','Engagement':'#ProfitLane #TruckDispatch #DispatcherLife','Product concept':'#ProfitLane #DispatchTools #AIassistant #TruckDispatch','Brand awareness':'#ProfitLane #TruckDispatch #SmallBusiness #DispatchTools'}
calendar=[]
for i,(title,category,hook,fmt,msg,caption,cta) in enumerate(ideas):
 calendar.append(dict(day=i+1,date=str(date(2026,11,9)+timedelta(days=i)),activity=activities[i],title=title,category=category,hook=hook,format=fmt,message=msg,caption=caption,hashtags=tags[category],cta=cta))
# Original creative treatments. All lines for Angel are draft dialogue for his approval,
# based on his stated vision, not historical quotations or invented experiences.
creative = [
    dict(concept='Angel puts two questions on the dispatch desk: who’s on the other end, and what does the load look like for this truck?',
         purpose='Lead with Angel’s proposed use of AI in broker communication and introduce the load recommendation.',
         cast='Angel speaks directly to the viewer.',
         props='Two paper cards labeled AI SYSTEM TRACKING and LOAD RECOMMENDATION, plus paper call and route icons.',
         setup='Film Angel at eye level with overhead inserts. Keep IN DEVELOPMENT visible while discussing either concept. Use unlabeled paper icons for the broker and dispatcher.'),
    dict(concept='Angel slides the empty leg into frame and shows why it belongs in a load review.',
         purpose='Show one proposed load recommendation input by calculating revenue per mile with and without pre-pickup deadhead.',
         cast='Angel speaks to camera and narrates the tabletop math.',
         props='Two route strips, pickup pin, marker, calculator and a paper IN DEVELOPMENT card.',
         setup='Film Angel at eye level and cut to the overhead route. Keep ILLUSTRATIVE CALCULATION visible whenever sample figures appear. Label the proposed score IN DEVELOPMENT and show only the proposed range.'),
    dict(concept='The viewer guesses what remains as expense cards slide into the payment.', purpose='Distinguish payment, a partial remainder and actual take-home pay.', cast='Helper’s hands and a conversational helper voiceover. Angel does not appear.', props='Paper $1,200 payment card, removable $400 fuel / $50 toll / $300 allocated-cost cards, folded question flap, calculator.', setup='Film overhead on off-white paper. Build each calculation in camera; use a phone editor only for counters and a two-second countdown. Keep the illustrative label visible whenever calculation figures appear.'),
    dict(concept='A client-to-client conversation about what Angel would tell a newer dispatcher.', purpose='Connect Angel’s trucking background and his priorities for newer dispatchers to the project.', cast='Angel answers across the desk. Let him describe his approximately eight years in trucking in his own words once he confirms the wording.', props='Notebook, blank review cards and phone stand.', setup='Film at eye level. Treat the lines as interview prompts and use Angel’s approved wording for his background and answers.'),
    dict(concept='A toy truck crosses a paper route while fuel counters fill a cup.', purpose='Show where estimated gallons and fuel cost come from, with units visible.', cast='Helper’s hands and natural voiceover; optional helper face for the opening. Angel does not appear.', props='Toy truck or folded paper truck, 600-mile route strip, ten paper tokens marked 10 gallons each, empty clear cup, calculator, $4-per-gallon card.', setup='Film overhead for movement and a side close-up for the cup. Tokens are symbols; use no liquids, fuel, driving footage or real route claim. Keep the illustrative label visible whenever calculation figures appear.'),
    dict(concept='Angel lays out the inputs he’d want someone to see alongside a recommendation.', purpose='Gather feedback on the proposed score without staging a result or decision.', cast='Angel speaks to viewers and moves the input cards.', props='Five input cards and a blank space marked PROPOSED 1–100 SCALE.', setup='Keep IN DEVELOPMENT on screen throughout. Show the range without a sample score, progress bar or software screen.'),
    dict(concept='A host gives viewers words they can use on the next broker call.', purpose='Show how to clarify a load and make a grounded counteroffer.', cast='One host teaches the talk track directly to the viewer.', props='Blank notebook and three tabs for timing, freight and extra charges.', setup='Shoot a desk-height master and overhead inserts. Keep the rate field blank.'),
    dict(concept='Viewers choose between matching payment cards before deadhead and timing are revealed.', purpose='Compare total miles, then challenge an incomplete acceptance decision.', cast='Helper host/voiceover with hands moving two paper trucks; no Angel appearance.', props='A/B route lanes on paper, two $1,200 cards, 500 loaded-mile labels, removable 100/200 deadhead strips, unknown-schedule flap.', setup='Film each lane overhead, then use a basic vertical split in a free phone editor. An entirely in-camera two-lane tabletop version works too. Keep the illustrative label visible whenever calculation figures appear.'),
    dict(concept='Two separate paper folders unfold to explain two proposed ideas.', purpose='Make Angel’s concepts understandable without imitating working software.', cast='Helper hands and conversational voiceover; no Angel appearance.', props='Two folders marked LOAD RECOMMENDATION / AI SYSTEM TRACKING, six proposed-input tabs, method/data/accuracy question cards, human-review card.', setup='Top-down phone shot. Slide paper between frames to simulate a storyboard, not product behavior. Keep PAPER CONCEPT / IN DEVELOPMENT visible in every shot.'),
    dict(concept='Angel turns a blank appointment field into the next question to ask.', purpose='Show why dispatcher judgment matters when the offer leaves something open.', cast='Angel talks directly to the viewer in a relaxed desk setup.', props='Blank checklist, appointment card, pen and proposed concept tab.', setup='Use a desk-height master and overhead inserts. Keep the paperwork generic and unpriced.'),
]
# End time, exact role-labeled dialogue, action, overlay, camera, transition/graphics, sound.
filming = [
    [
        (3, [('Angel', 'Where should AI help dispatchers?')], 'Angel looks into the phone camera and puts the first paper card on the desk.', 'AI on the dispatcher’s side', 'Eye-level close-up.', 'Open on Angel and cut to the card.', 'Start on Angel’s voice.'),
        (15, [('Angel', 'If a broker’s messages or rate replies are automated, would that change how you follow up? That decision is why I’m exploring AI system tracking for ProfitLane.')], 'Place a paper message icon between two unnamed sides of a conversation.', 'Proposed AI system tracking • In development', 'Quick overhead insert, then back to Angel.', 'Underline follow up in amber.', 'Give the question a short pause.'),
        (28, [('Angel', 'The idea is to help dispatchers identify logistics companies that use AI to communicate or negotiate with them. Then you can decide who you want to work with.')], 'Angel points to the concept card and leaves room for a follow-up question.', 'Identify AI use in broker communication', 'Desk-height close-up.', 'Hold the paper label beside the message icon.', 'Keep the delivery conversational.'),
        (41, [('Angel', 'That’s what I mean by putting AI on the dispatcher’s side. If you need someone to confirm a pickup exception or talk through a rate, you choose how to follow up.')], 'Write pickup exceptions and rate questions on a blank note.', 'Pickup exceptions • Rate questions', 'Overhead on the note, then eye level.', 'Reveal the two questions one at a time.', 'Use a natural pause between examples.'),
        (54, [('Angel', 'I’m also exploring a one-to-one-hundred load recommendation. I want it to consider what the load pays and what the truck has to do to make the trip.')], 'Place the load recommendation card next to the route icon.', 'Proposed 1–100 recommendation • In development', 'Overhead insert.', 'Place the second concept card separately from AI system tracking.', 'Give the range a short reading beat.'),
        (66, [('Angel', 'Both ideas are in development. The dispatcher makes the call. Next I’ll show you why the miles to pickup belong in that load review.')], 'Move the empty route strip beside the recommendation card.', 'Next up • The miles to pickup', 'Desk-height close-up.', 'End the insert on the route strip.', 'Keep the emphasis on the next practical question.'),
        (76, [('Angel', 'When would you want a person on the other end of a broker conversation? Tell me what you’d ask them.')], 'Angel turns the blank follow-up note toward the viewer.', '@profitlane.dispatch', 'Return to the opening shot.', 'Hold on the question before ending.', 'End on room tone.'),
    ],
    [
        (3, [('Angel', 'Would your load score count deadhead?')], 'Angel slides the empty route strip up to the pickup pin.', 'Deadhead • Miles to pickup', 'Eye level, then close overhead.', 'Cut on the two strips meeting.', 'Use one paper tap.'),
        (15, [('Angel', 'I want the ProfitLane recommendation to count those miles. The score is in development. Here’s an illustrative calculation you can do yourself.')], 'Show the paper concept card, then clear it to bring in the calculator.', 'Proposed load score • In development', 'Desk-height close-up into overhead.', 'Switch to the illustrative label before revealing the figures.', 'Leave a short pause before the math.'),
        (28, [('Angel', 'Start with twelve hundred dollars and five hundred loaded miles. That’s two dollars and forty cents per loaded mile. Now check where the truck will be empty.')], 'Place the payment above the loaded strip and write the division.', '$1,200 ÷ 500 loaded mi = $2.40/loaded mi', 'Locked overhead.', 'Hold the units beside the result.', 'Read the units out loud.'),
        (41, [('Angel', 'In this calculation, pickup is another hundred miles away. That’s six hundred miles from the truck’s empty location through delivery.')], 'Unfold and join the route strips, then write the total.', '100 + 500 = 600 total miles', 'Top down with both ends visible.', 'Hold the equation alongside the route.', 'Use one marker sound.'),
        (54, [('Angel', 'Divide the same payment by six hundred and you get two dollars per total mile in revenue. That still needs to cover fuel and the rest of the trip costs.')], 'Place the two results side by side.', '$1,200 ÷ 600 mi = $2.00/total mi', 'Close-up on both units.', 'Underline total miles on the second result.', 'Leave a short reading pause.'),
        (67, [('Angel', 'That’s why deadhead belongs alongside pay in the proposed score. Confirm where and when the truck empties, then check the route to pickup before you decide.')], 'Point to the route start and pickup pin.', 'Proposed input • Pre-pickup deadhead', 'Overhead with a quick eye-level insert.', 'Trace the route with a pencil.', 'Deliver as advice someone can use on their next offer.'),
        (78, [('Angel', 'Save this for your next load review. What else would you want to see alongside a score before making the call?')], 'Angel turns back to the viewer with the route in frame.', 'What else would you check?', 'Return to the opening crop.', 'Reset the empty strip for the loop.', 'Finish on the question.'),
    ],
    [
        (3, [('Host', 'Twelve hundred. How much stays?')], 'Hands cover a folded remainder flap under a $1,200 payment card.', 'Illustrative expense calculation', 'Overhead close-up; no presenter introduction.', 'Quick push-in made by moving the phone slightly closer in a second take.', 'Paper tap marks the hook.'),
        (15, [('Host', 'These are illustrative amounts. Guess what remains after these expenses, then think of one more cost you’d check before calling it profit.')], 'Set three face-down expense cards around the payment; leave the answer flap closed.', 'Illustrative expenses', 'Locked top-down, with all numbers inside the central safe area.', 'A two-second 3–2–1 graphic invites a guess; do not claim a live poll.', 'Brief ticking under the visual hold only.'),
        (28, [('Host', 'First, suppose fuel is four hundred dollars. Then tolls are fifty. Slide those out of the payment. What is left at this step?')], 'Flip fuel and toll cards and slide each under the payment while a handwritten counter drops.', '$1,200 − $400 − $50 = ?', 'Close-up on each flip, then return to the overhead master shot.', 'Reveal $750 only after the question; use charcoal numbers on off-white.', 'Two restrained taps match the two deductions.'),
        (42, [('Host', 'Seven hundred and fifty. Now suppose we allocate three hundred in other operating costs. Here comes the next reveal: four hundred and fifty remains in this example.')], 'Move the $300 card, then lift the remainder flap to reveal $450.', '$750 − $300 = $450 remaining', 'Side close-up of the lifting flap, then full worksheet overhead.', 'One clean answer reveal; no green profit badge or cash-rain animation.', 'Use a quiet page-flip sound rather than a jackpot cue.'),
        (56, [('Host', 'That’s the partial remainder after the expenses you’ve counted so far. Before you estimate take-home pay, check what’s still missing from the worksheet.')], 'Place a partial remainder tab beside the calculation and point to the blank expense line.', 'Partial remainder • Check remaining expenses', 'Overhead, then a tight insert on costs listed versus costs not listed.', 'Widen the frame to reveal space below the worksheet for more questions.', 'Pause after partial remainder.'),
        (70, [('Host', 'Labor, maintenance, insurance, financing, applicable fees and taxes may still need review. Check what applies to your business and avoid counting the same expense twice.')], 'Fan out possible-cost cards, keeping them unpriced; do not pretend the list is complete.', 'Which applicable costs are still missing?', 'Low desk-level fan reveal, then return to the full overhead shot.', 'Bring in three cards at a time to avoid a wall of text.', 'Narration stays clear; no added tax rates or percentages.'),
        (82, [('Host', 'What cost would you check next? Put one in the comments. A useful review starts with what the payment needs to cover, not the headline alone.')], 'Leave the empty next-cost slot in frame and place a pencil beside it.', 'What would you check next?', 'Locked top-down; optional hand points to the blank slot.', 'Hold the question two seconds, then fold the answer flap shut to loop.', 'End on the paper fold with no sales outro.'),
    ],
    [
        (3, [('Angel', 'What should a new dispatcher ask first?')], 'Angel sets a blank checklist between himself and the viewer.', 'Ask Angel', 'Unhurried eye-level shot.', 'Open on the question.', 'Record clean desk audio.'),
        (15, [('Angel', 'Before getting into the rate, I’d ask where and when the truck is ready. That tells you how much time and driving you have before pickup.')], 'Write empty location and ready time.', 'Where and when is the truck ready?', 'Overhead insert with the desk still visible.', 'Cut as the pen hits the page.', 'Leave space after the first question.'),
        (28, [('Angel', 'Then I’d confirm the freight fits the equipment and check the appointment with the driver. If something’s missing, I’d turn that into my next question for the broker.')], 'Angel adds equipment and pickup window to the page.', 'Equipment fit • Appointment', 'Cut from Angel to the card.', 'Reveal one field at a time.', 'Keep it at conversation pace.'),
        (41, [('Angel', 'That’s the kind of support I want ProfitLane to provide. A newer dispatcher should have the relevant details in front of them when it’s time to review an offer.')], 'Angel brings the questions together on one page.', 'What do you need to review?', 'Eye-level medium close-up.', 'Keep the hands and page in frame.', 'Use Angel’s natural wording.'),
        (54, [('Angel', 'One idea I’m exploring is a recommendation score. It’s in development. The dispatcher still has to weigh the schedule, the costs and what they know about the truck.')], 'Place a small concept tab alongside the notebook.', 'Proposed recommendation • In development', 'Three-quarter desk angle.', 'Keep the concept label visible for the whole explanation.', 'Pause before the last sentence.'),
        (65, [('Angel', 'My focus is independent dispatchers. If you’re an operator starting to handle your own dispatching, I want these conversations to speak to you too.')], 'Angel turns the page toward the viewer.', 'Independent dispatchers first', 'Return to eye level.', 'Hold on Angel as he finishes.', 'Use a conversational delivery.'),
        (75, [('Angel', 'What would you ask if you were reviewing your first load? Leave the question and I’ll use it to guide what we talk through next.')], 'Leave an empty question line in the notebook.', 'What would you ask Angel?', 'Opening desk angle.', 'Hold the page before looping.', 'End on the open question.'),
    ],
    [
        (3, [('Host', 'How many gallons is this?')], 'A toy truck stops beside a cup and ten hidden paper tokens.', 'Illustrative fuel calculation', 'Low close-up of the toy, then a quick overhead cut.', 'Use the truck moving into frame as the transition.', 'A light slide sound; no real engine audio needed.'),
        (15, [('Host', 'For this illustrative calculation, start with six hundred total miles and assume six miles per gallon. Keep those units visible.')], 'Move the truck over a paper 100-empty plus 500-loaded route; reveal the 6 MPG card.', '600 total miles • Assumed 6 MPG', 'Locked overhead; hand moves the truck, not the camera.', 'Mileage counter animates to 600; route is clearly marked schematic.', 'Voiceover sounds like a colleague working through the example.'),
        (28, [('Host', 'Six hundred divided by six gives one hundred gallons. Each paper token stands for ten gallons. Count ten tokens into the cup with me.')], 'Drop ten paper tokens marked 10 GAL into an empty cup, grouped in pairs to keep the count quick.', '10 tokens × 10 gallons = 100 gallons', 'Side close-up of the cup; insert the division above it in editing.', 'Use stop-motion jump cuts for pairs of tokens, followed by a two-second hold.', 'Soft paper ticks match the drops; no liquids or actual fuel are used.'),
        (41, [('Host', 'Now assume four dollars per gallon. One hundred gallons times four dollars gives a four-hundred-dollar fuel estimate. The tokens show quantity; the price card turns it into cost.')], 'Place $4/GAL beside the cup; slide a $400 ESTIMATE card beneath it.', '100 gallons × $4 = $400 estimate', 'Overhead with the unit cards in one readable line.', 'Match cut from the final token to the cost card. Reveal dollars only after the gallons.', 'Leave space after four hundred for the result to read.'),
        (54, [('Host', 'What if the assumed price becomes five dollars? Same gallons, different estimate: five hundred dollars. Use a route-relevant price estimate when you do this for your own truck.')], 'Flip the price card to $5 and replace $400 with $500; keep assumed/example labeling visible.', 'Illustrative: 100 gal × $5/gal = $500', 'Tight card-flip insert, then a wide shot of both calculations.', 'Use a clean flip transition; never style this as a live market ticker.', 'One paper-flip sound and a brief hold.'),
        (66, [('Host', 'Change the miles, fuel economy or price and you need a fresh calculation. Fuel alone still does not cover every operating cost or decide whether to book.')], 'Lift the three input cards out, leaving the cup and a broader review checklist.', 'Inputs change → estimate changes', 'Top-down, with the old answer moved aside rather than automatically updating a product UI.', 'Three small arrows connect the input cards; no complex animation required.', 'Narration carries the explanation; keep music off during arithmetic.'),
        (77, [('Host', 'Save the method. Which input would you double-check first: total miles, fuel economy or price? Tell us why, not just a number.')], 'End with the three cards spaced for a clear choice; the toy rolls back to the starting point.', 'Miles, MPG or price?', 'Same low toy-truck shot as the hook for a loop.', 'Hold the question for two seconds before resetting the toy.', 'Paper slide closes the loop.'),
    ],
    [
        (3, [('Angel', 'What would you want a load score to consider?')], 'Angel fans the proposed input cards onto the desk.', 'Proposed 1–100 score • In development', 'Eye-level opening followed by overhead.', 'Cut on the card fan.', 'Open on the question.'),
        (17, [('Angel', 'I want the recommendation to give newer dispatchers a starting point for reviewing a load. Here are the details I’m proposing it consider.')], 'Angle the row of cards toward camera.', 'Proposed recommendation', 'Three-quarter desk close-up.', 'Use a physical card reveal.', 'Pause before flipping the first card.'),
        (31, [('Angel', 'I’d put the pay in view and ask how far the truck has to go empty before it can pick up. That drive takes fuel and time too.')], 'Turn over payment and deadhead.', 'Load payment • Pre-pickup deadhead', 'Overhead close-up.', 'Underline each as it’s mentioned.', 'Keep both captions readable.'),
        (47, [('Angel', 'I’d also look at diesel prices where the truck will fuel, the number of pallets and the weight in relation to the distance.')], 'Turn over the remaining three cards.', 'Area diesel prices • Pallets • Weight and distance', 'Wider overhead.', 'Reveal the cards in sequence.', 'Leave a short hold after the last card.'),
        (62, [('Angel', 'Which of those would you want to see first? Think about what you’d need to ask if the offer leaves that detail blank.')], 'Move one blank question card into the center.', 'What would you check first?', 'Eye-level question and overhead hold.', 'Give viewers two seconds to choose.', 'Leave the pause quiet.'),
        (77, [('Angel', 'The scoring method has not been validated. I want the dispatcher to be able to review the details and make the call with the information they have.')], 'Place the question card beside the proposed range.', 'In development • Dispatcher decides', 'Desk-level close-up.', 'Keep all visuals on paper.', 'Use a straightforward delivery.'),
        (90, [('Angel', 'Tell me the input you’d want next to a recommendation. I’d like to know what would make it useful at your desk.')], 'Hold the cards in a row for the comments prompt.', 'Which input would you want to see?', 'Return to the opening angle.', 'End on the cards for a loop.', 'Leave a short hold after Angel’s question.'),
    ],
    [
        (3, [('Host', 'Before you counter, ask this.')], 'Open a notebook to three blank tabs.', 'Before you counter', 'Tight notebook insert then eye level.', 'Cut on the notebook opening.', 'One paper tap.'),
        (16, [('Host', 'First ask, “What are the pickup and delivery windows, and what time zone are they in?” Check those windows against when your driver can actually be there.')], 'Flip the timing tab and underline time zone.', 'Confirm both appointment windows', 'Overhead insert.', 'Keep the question on screen long enough to save.', 'Give the quote its own breath.'),
        (29, [('Host', 'Next ask, “What’s the weight, pallet count and equipment requirement?” Follow up about stops or handling instructions that could change the trip.')], 'Flip the freight tab.', 'Confirm freight and equipment', 'Eye-level with a notebook cutaway.', 'Write the fields as they are named.', 'Keep delivery direct.'),
        (43, [('Host', 'For extra charges, ask, “Can you send the detention and unloading terms in writing?” Find out when to give notice and what proof they’ll need.')], 'Flip the extra-charge tab.', 'Get the accessorial terms in writing', 'Close overhead.', 'Underline notice and proof.', 'Hold the wording for a beat.'),
        (57, [('Host', 'Now explain what you’re pricing. Try, “With the miles to pickup and that delivery window, I’d need room in the rate. Is there flexibility?”')], 'Point to the blank rate line and the two facts next to it.', 'Tie the counter to the trip', 'Eye-level delivery.', 'Show the sentence in short caption chunks.', 'Read it as a real question.'),
        (70, [('Host', 'Give a specific counter only once you know what the carrier has authorized and what the trip needs to cover. Ask for the agreed details in the written rate confirmation.')], 'Underline carrier floor and written confirmation.', 'Know your floor • Confirm in writing', 'Three-quarter desk angle.', 'Hold the two reminders side by side.', 'Pause briefly between reminders.'),
        (82, [('Host', 'Save these questions for the next call. What would you want the broker to confirm before you give a number?')], 'Hold the checklist for a screenshot.', 'What would you ask the broker?', 'Return to the overhead opening shot.', 'Leave the full checklist in frame for two seconds.', 'End on room tone.'),
    ],
    [
        (3, [('Host', 'A or B? Same payment.')], 'Two $1,200 illustrative payment cards enter from opposite sides.', 'Illustrative comparison • A / B', 'Overhead split-screen or two paper lanes in a single frame.', 'Cards meet in the center on a match cut.', 'Two paper taps, one for each option.'),
        (16, [('Host', 'Both have five hundred loaded miles. Before you choose, I am hiding the empty miles to pickup. Keep your first thought, then watch the reveal.')], 'Toy trucks wait behind two folded deadhead strips; loaded sections look identical.', '500 loaded miles each • What is hidden?', 'Top-down symmetrical lanes; no moving handheld camera.', 'Two-second 3–2–1 countdown, followed by the first flap lift.', 'Brief ticks only under the hold.'),
        (29, [('Host', 'Load A has one hundred deadhead miles. Load B has two hundred. That makes six hundred total miles for A and seven hundred for B.')], 'Unfold the route strips; B visibly extends farther before pickup. Move both trucks to the pickup line.', 'A: 600 total • B: 700 total', 'Wider overhead so the different empty legs are visible.', 'Animate two mileage counters in step with the toy trucks, or reveal handwritten totals in camera.', 'Soft toy slides with clear voiceover.'),
        (43, [('Host', 'Divide twelve hundred by each total. A gives two dollars per total mile. B gives about one seventy-one. Those are revenue comparisons, not profit figures.')], 'Place calculator/result cards at the end of each route; retain units and illustrative labels.', 'A: $2.00/total mile • B: about $1.71', 'Alternate close-ups of the two calculations, then return to the full comparison.', 'Reveal A and B results in the order spoken; hold both for two seconds.', 'One click per result; no winner sound.'),
        (56, [('Host', 'Tempted to call A the winner? There is another flap. We have not compared actual costs, appointments or what happens after delivery. Those details are still unknown.')], 'Lift a shared schedule/other-costs flap to reveal question marks under both loads.', 'Still missing: costs • schedule • next move', 'Side angle for the surprise lift, then overhead.', 'Widen the frame to show the unanswered fields; do not fabricate a twist outcome.', 'Paper reveal sound and a short quiet beat.'),
        (69, [('Host', 'Deadhead explains the mileage difference here. Before choosing, check the driver’s schedule and how the delivery location sets up the next move.')], 'Hands gather the unknowns into a final review area instead of pushing either truck into an accepted pile.', 'One comparison ≠ complete decision', 'Overhead with both options equally visible.', 'Draw a bracket around the two total-mile results to show the limited comparison.', 'Narration stays friendly; avoid making the viewer feel tricked.'),
        (81, [('Host', 'Which pays more per mile driven? Put your answer in the comments and tell us what else you’d confirm before booking.')], 'Hold both results beside the unanswered fields, then close the deadhead flaps to reset.', 'Which has higher revenue per mile? What else would you check?', 'Same symmetrical shot as the hook.', 'Hold for two seconds, then match cut to the two payment cards for a loop.', 'No advertising outro; finish on the question.'),
    ],
    [
        (3, [('Guide', 'Where would you want a second look?')], 'Two folders pop open by hand; the camera sees the table edges so the physical medium is obvious.', 'PAPER CONCEPT • IN DEVELOPMENT', 'Locked overhead, no fake device frame.', 'Stop-motion in two frames per folder opening, or a plain jump cut.', 'Paper pop/tap sounds; avoid interface notification sounds.'),
        (18, [('Guide', 'Folder one is the proposed load recommendation score. Angel wants it to support a dispatcher reviewing a load, especially someone new to dispatching. It would not make the booking decision.')], 'Open the score folder to a REVIEW INPUTS page, without a displayed recommendation value.', '1. Proposed recommendation score', 'Overhead close-up of the folder interior.', 'Slide the input tabs into view; no loading bar or generated result.', 'Conversational voiceover, with a brief reading pause.'),
        (33, [('Guide', 'The proposed inputs include weight relative to distance, deadhead before the trip, diesel prices in relevant areas, pallet count and load payment. No working or validated score is shown here.')], 'Arrange the named input tabs in order, using two passes so the frame is not crowded.', 'Proposed inputs • No validated result', 'Close overhead with enough room for a clear persistent concept label.', 'Underline each tab as named. Retain payment emphasis without inventing weights.', 'Use the page movements for rhythm rather than added sound effects.'),
        (48, [('Guide', 'Folder two is AI system tracking. Its intended purpose concerns identifying logistics companies using AI in broker–dispatcher negotiation or communication, so dispatchers can choose whom to work with.')], 'Move a question marker between generic broker and dispatcher paper figures. Do not identify any actual company as using AI.', '2. AI system tracking • Proposed purpose', 'Wider overhead reveals the second folder separately from the first.', 'A hand-drawn arrow explains the communication context, not a detection operation.', 'Quiet marker scratch under the voiceover.'),
        (63, [('Guide', 'How would identification work? What information would it need? How reliable could it be? The method, data access, accuracy and availability still need confirmation. This is a storyboard, not detection software.')], 'Pull out method, information, accuracy and availability question tabs; leave them unanswered.', 'Method / data / accuracy / availability: unverified', 'Macro inserts on question tabs, returning to the visibly physical paper setup.', 'No scans, fake company flags, confidence meters or green checks. Questions reveal by hand.', 'Pause after each short question; keep the sound understated.'),
        (77, [('Guide', 'One idea starts with an offer. The other starts with a broker conversation. In both cases, the dispatcher decides what to check next and whether the load works for the truck.')], 'A human-review card remains on the table after both folders close.', 'AI assists. The dispatcher decides.', 'Wider tabletop shot showing all props, with no product screen.', 'Match cut on folder closures leaves the human-review card as the focal point.', 'Two soft folder closes and a small pause.'),
        (90, [('Guide', 'Which idea would you want explained further? Follow for confirmed updates. Once an approved product page and actual demo route exist, we will share how to explore them.')], 'The two closed folders sit beside the approved handle; add no fake URL or contact information.', '@profitlane.dispatch • Demo details when available', 'Static overhead end frame with minimal, readable text.', 'Hold two seconds and reopen the folders to loop to the hook.', 'End with paper movement, not a corporate ad sting.'),
    ],
    [
        (3, [('Angel', 'What would make you pause before booking?')], 'Angel circles an empty appointment field.', 'What still needs an answer?', 'Tight pen insert then eye level.', 'Start on the circle.', 'Use one pencil sound.'),
        (16, [('Angel', 'An unconfirmed time would do it for me. I’d ask the broker for the pickup and delivery windows and make sure I have the time zones right.')], 'Write pickup and delivery on a blank card.', 'Confirm the appointment windows', 'Overhead insert.', 'Show both windows in the same frame.', 'Leave a beat for the two fields.'),
        (29, [('Angel', 'Then I’d check with the driver. When can the truck get there, and does the timing actually work for the rest of the trip?')], 'Put the truck availability card beside the appointment card.', 'Confirm with the driver', 'Desk-height close-up.', 'Cut between the cards and Angel.', 'Use a natural pause after the question.'),
        (42, [('Angel', 'I’d also ask if there are extra stops or unloading requirements. If the details change the drive or the time at a stop, they change what I’m reviewing.')], 'Slide a stops tab and an unloading tab into the checklist.', 'Extra stops • Unloading', 'Overhead.', 'Reveal one tab as each is named.', 'Keep the delivery matter of fact.'),
        (55, [('Angel', 'That’s what I want ProfitLane to support: give dispatchers help reviewing the details so they can ask the next question. The recommendation score is still a concept in development.')], 'Place the concept tab at the edge of the checklist.', 'Proposed load score • In development', 'Eye-level medium close-up.', 'Keep the focus on Angel and the checklist.', 'Continue at the same pace.'),
        (66, [('Angel', 'If I’m waiting on the appointment, I want to know who can confirm it and when I should follow up. Then I can make the decision with the driver’s schedule in mind.')], 'Write a follow-up line beside the appointment field.', 'Who can confirm it?', 'Close insert on the notebook.', 'Hold the follow-up line quietly.', 'Let the last phrase land.'),
        (77, [('Angel', 'What detail would make you pause? Tell me one question you’d want answered before you commit the truck.')], 'Angel turns the checklist toward the viewer.', 'What would make you pause?', 'Return to the opening desk angle.', 'End near the circled field for a loop.', 'Finish on Angel’s question.'),
    ],
]

posts=[x for x in calendar if x['activity']=='Publish']
scripts=[]
for i,p in enumerate(posts[:10]):
 beats=[]
 start=0
 treatment=creative[i]
 for end,lines,visual,text,camera,edit,audio in filming[i]:
  dialogue=[dict(speaker=role,line=line) for role,line in lines]
  beats.append(dict(start=start,end=end,dialogue=dialogue,spoken='\n'.join(f"{role}: {line}" for role,line in lines),visual=visual,text=text,camera=camera,edit=edit,audio=audio))
  start=end
 p['hook']=' '.join(d['line'] for d in beats[0]['dialogue'])
 scripts.append(dict(number=i+1,day=p['day'],date=p['date'],title=p['title'],hook=p['hook'],speaker=treatment['cast'],cast=treatment['cast'],concept=treatment['concept'],purpose=treatment['purpose'],props=treatment['props'],setup=treatment['setup'],format=p['format'],length=f"About {start} seconds",duration=start,word_count=sum(len(d['line'].split()) for b in beats for d in b['dialogue']),script='\n\n'.join(b['spoken'] for b in beats),scenes='\n'.join(f"{b['start']}–{b['end']}s: {b['visual']} Camera: {b['camera']} Edit: {b['edit']}" for b in beats),text='\n'.join(f"{b['start']}–{b['end']}s: {b['text']}" for b in beats),beats=beats,caption=p['caption'],hashtags=p['hashtags'],cta=p['cta']))
data=dict(calendar=calendar,scripts=scripts)
(ROOT/'content.js').write_text('window.PROFITLANE_CONTENT = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
with (ROOT/'content-calendar.csv').open('w',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(calendar[0]),lineterminator="\n"); w.writeheader(); w.writerows(calendar)
intro='# 30-day TikTok content calendar\n\nSuggested window: November 9–December 8, 2026. Publish three times weekly: 13 publishing slots. The other 17 days are production, response and review days with reserve concepts, not extra daily posts. Draft audience: independent dispatchers first; independent operators starting their own dispatching second. Goals: brand awareness and attracting potential customers. Tone: educational, professional, casual and relatable. The posts draw on everyday dispatch work. Label sample math “Illustrative calculation” on screen and in the caption. Keep proposed ProfitLane concepts labeled “In development.” Dates remain suggested and can be shifted. Suggested publishing test: 6 p.m. in the audience’s primary time zone; validate through account analytics. See the CSV for spreadsheet use.\n\n'
for p in calendar:
 intro+=f"## Day {p['day']} · {p['date']} · {p['activity']}\n\n"
 for k,label in [('title','Video topic / reserve idea'),('category','Pillar'),('hook','Hook'),('format','Format'),('message','Main message'),('caption','Caption'),('hashtags','Hashtags'),('cta','CTA')]: intro+=f"- **{label}:** {p[k]}\n"
 if p['activity']!='Publish': intro+='- **Work today:** Prepare this reserve concept, respond to relevant comments, or review equal-window results. Do not publish an extra video by default.\n'
 intro+='\n'
(ROOT/'content-calendar.md').write_text(intro.rstrip()+'\n')
s="""# First ten TikTok videos · creative filming scripts

## Start here

These are complete draft scripts with role-labeled dialogue and timed storyboards. **SAY** contains the words to record; read only your role's lines. Camera, action, edit, sound and overlay instructions are not spoken. Timecodes are elapsed minutes:seconds and are planned edit timings, not measured footage. Rehearse at a natural pace and adjust boundaries without rushing; countdowns and reveals include short visual holds.

Angel speaks in videos **1, 2, 4, 6 and 10**. Video **1** explains his reasons for incorporating AI, and **2** shows why deadhead matters to the proposed recommendation. Use his lines as draft prompts and confirm his background wording with him before filming. Video **7** walks viewers through broker-call wording. Videos **3, 5 and 8** use labeled illustrations to explain expenses, fuel and deadhead. Video **9** uses paper cards to explain two proposed concepts.

## Small-business production kit

A phone, inexpensive stand or stack of books, window light, quiet desk, paper, marker, calculator and a helper are enough. A toy truck can be a folded paper arrow. Draw schematic routes rather than sourcing map footage. Use a basic phone editor for split screens, freeze frames and simple counters; each storyboard also works with physical paper reveals and straight cuts. No premium animation, second camera or working product screen is required. Film one angle, move the phone, then record the insert. Record the talking-head take first, then capture the worksheet and route inserts.

Use the existing brand assets unchanged: charcoal #2B2F33, amber #F5A623, off-white #F7F5F0 and approved white artwork. Use Barlow Condensed for headings and Barlow for body text, with brand fallbacks. Put charcoal text on off-white/amber; use off-white/amber on charcoal. Avoid small amber text on off-white. Keep logos proportionate and overlays inside TikTok's safe area. Subtitles follow the dialogue; overlays highlight the idea and should appear only at the named reveal.

Shoot stationary in vertical 9:16. No filming while driving. Original footage of a stationary toy/desk is enough; any real trucking B-roll must be safe, original or properly licensed and contain no identifying customer data. Use clean voice audio and quiet licensed music only where it does not hide speech. No strobe effects or copied competitor footage.

Keep **ILLUSTRATIVE CALCULATION** visible whenever sample figures appear and identify them in the caption. Keep **CONCEPT / IN DEVELOPMENT** visible when showing proposed features. Use generic props and blank fields for freight information. Product exploration and demo CTAs wait for an approved page, a real demo and a working request route.

## Video index and format balance

"""
for p in scripts:
 s+=f"{p['number']}. **{p['title']}** — {p['format']} · {p['length']}\n"
s+='\n'
def timestamp(seconds):return f"{seconds//60:02d}:{seconds%60:02d}"
for p in scripts:
 s+=f"## {p['number']}. {p['title']}\n\n**Draft slot:** Day {p['day']} · {p['date']}\n\n**Target length:** {p['length']} · {p['word_count']} spoken words plus visual holds\n\n**Creative concept:** {p['concept']}\n\n**Purpose:** {p['purpose']}\n\n**Who appears / roles:** {p['cast']}\n\n**Props / materials:** {p['props']}\n\n**Low-budget setup:** {p['setup']}\n\n**Opening hook:** {p['hook']}\n\n"
 for b in p['beats']:
  s+=f"### {timestamp(b['start'])}–{timestamp(b['end'])}\n\n**SAY**\n\n"
  for d in b['dialogue']:s+=f"> **{d['speaker']}:** {d['line']}\n\n"
  s+=f"**SHOW / ACTION:** {b['visual']}\n\n**CAMERA / ANGLE:** {b['camera']}\n\n**TRANSITION / GRAPHICS:** {b['edit']}\n\n**ON-SCREEN TEXT:** {b['text']}\n\n**SOUND / DELIVERY:** {b['audio']}\n\n"
 s+=f"**Caption:** {p['caption']}\n\n**Hashtags:** {p['hashtags']}\n\n**Natural CTA / production condition:** {p['cta']}\n\n---\n\n"
(ROOT/'video-scripts.md').write_text(s.rstrip()+'\n')
print('Created 30 calendar entries and 10 distinct creative filming scripts.')
