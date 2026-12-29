(function(root){
'use strict';
const M=root.KaizenMultiplicativeModel,E=M.make;
const routes=['multiplication-groups-lesson','multiplication-arrays-lesson','division-sharing-grouping-lesson','multiplication-division-facts-lesson','multiplication-division-problems-lesson'];
const titles=['Equal groups and multiplication','Arrays and connected products','Sharing and grouping','Connected facts and remainders','Multi-step multiplication and division'];
const keyIdeas=['Multiplication finds the total in equal groups. Both the number of groups and the amount in each group matter.','An array has equal rows and columns. Turning the same array changes its organisation, not its total.','Sharing asks how many in each group. Grouping asks how many groups. Identify which quantity is unknown.','Multiplication checks division. A remainder must be smaller than the divisor, and the story decides what to do with it.','Use each result in the next relationship. Label its unit and draw a new model before the next calculation.'];
function build(level){
 const example=(name,q,view='bar',note='')=>({name,title:name,lead:q.prompt,q,view,steps:M.totalSteps(q,view),note:note||'Begin with the question and allow an individual model. Reveal the whole, equal groups, known quantities and unknowns separately, then the calculation, result and check. Ask what every factor or divisor represents; do not identify an operation by a keyword alone.'});
 const thought=(name,title,lead,replies,note)=>({name,title,lead,thought:replies,steps:replies.length,note});
 const practice=(name,mode,seed,view='bar')=>({name,title:name,lead:'Work on paper. Use a model to explain your reasoning.',practice:mode,seed,practiceView:view,steps:0,note:'Each question has independent slow-model controls, a hidden final answer and a complete worked solution. Fresh sets stay in this lesson; Original questions restores the planned set. Accept a different valid method. For remainders, insist on an answer that fits the story and names the correct unit.'});
 const explore=(mode)=>({name:'Explore a new example',title:'What changes? What stays the same?',lead:'Change the example and explain the relationship.',explorer:mode,steps:0,note:'Choose bounded factors or a reviewed sharing/grouping/remainder preset. A change resets every reveal. Keep the unit objects fixed in size and remember that a new bar may use a different scale.'});
 if(level===1)return [
 example('Build equal groups',E('multiply',{groups:4,size:3,unit:'shells',groupUnit:'bags',prompt:'Four bags each hold three shells. How many shells are there altogether?'}),'build-groups','Start with four empty outlines. Fill one bag, then one further equal bag per click. Count in threes only after every bag is filled. Distinguish four groups of three from four plus three.'),
 example('Connect groups to a bar',E('multiply',{groups:3,size:5,unit:'pencils',groupUnit:'boxes'})),
 thought('Are the groups equal?','Can we multiply the number of groups by one group size?','Three bags hold 2, 4 and 3 shells. Would 3 × 3 explain the total?',['The bags do not all contain three shells.','2 + 4 + 3 = 9 finds this total.','3 × 3 also gives 9, but does not describe these unequal bags.'],'A numerically correct total is not enough to justify the equal-groups model. Ask learners to repair the grouping or explain why addition is appropriate.'),
 explore('groups'),practice('Your turn','groups',2101),practice('Show what you know','groups',2102)
 ];
 if(level===2)return [
 example('Build an array',E('multiply',{groups:3,size:5,unit:'seeds',groupUnit:'rows',prompt:'There are three equal rows of five seeds. How many seeds are there?'}),'array'),
 example('Turn the same array',E('multiply',{groups:4,size:6,unit:'counters',groupUnit:'rows',prompt:'Four rows of six counters make an array. What happens to the total if the array is turned?'}),'rotate-array','Keep all 24 counters. A turned array has six rows of four. Explain why the two products are equal without treating the factors as the same story.'),
 example('Use a known product',E('multiply',{groups:5,size:7,unit:'counters',groupUnit:'rows',prompt:'A five-by-seven array can be split after three rows. How could 3 × 7 help you find 5 × 7?'}),'split-array','Reveal the full equal array, mark three rows and two rows, calculate each partial product and combine. Do not lose or duplicate a row at the cut.'),
 explore('arrays'),practice('Your turn','arrays',2201,'array'),practice('Show what you know','arrays',2202,'array')
 ];
 if(level===3)return [
 example('Share one at a time',E('sharing',{total:12,groups:3,unit:'stickers',groupUnit:'children',prompt:'Twelve stickers are shared equally between three children. How many stickers does each child receive?'}),'share-one','Place one sticker at a time in successive groups. The unassigned pile shrinks by the same amount, so the total stays twelve. After four complete rounds, each child has four. The divisor three counts children, not stickers per child.'),
 example('Make groups of a known size',E('grouping',{total:12,size:3,unit:'stickers',groupUnit:'bags',prompt:'Twelve stickers are packed with three stickers in each bag. How many bags can be filled?'}),'make-groups','Make one complete group of three at a time. Here the divisor three is the number of stickers in a bag. The answer counts bags, unlike the sharing example where it counts stickers per child.'),
 example('Represent sharing with a bar',E('sharing',{total:20,groups:4,unit:'pencils',groupUnit:'children'})),
 thought('What does the answer count?','Both questions use 12 ÷ 3. Are their answers the same kind of amount?','Compare sharing twelve stickers among three children with packing twelve stickers in bags of three.',['The numerical quotient is four in both questions.','Sharing gives four stickers per child.','Grouping gives four bags. The unit explains the meaning.'],'Return to the two concrete models. Invite learners to label the total, number of groups and group size before deciding what the answer counts.'),
 explore('division'),practice('Your turn','division',2301),practice('Show what you know','division',2302)
 ];
 if(level===4)return [
 example('Connect four facts',E('multiply',{groups:3,size:4,unit:'counters'}),'fact-family','Reveal the array and twelve total counters. Relate 3 × 4 and 4 × 3 to the two different divisions. Do not describe the group count and group size as interchangeable meanings even though the products agree.'),
 example('Complete groups and a remainder',E('grouping',{total:17,size:4,unit:'beads',groupUnit:'bags'})),
 example('Why an extra bus is needed',E('buses',{people:17,seats:4}),'bar','Four full buses carry sixteen people, leaving one person waiting. Four remainder one is not an acceptable final number of buses. Use a new bar for the extra bus; do not discard the remainder.'),
 thought('Division by zero','Could we make groups of zero?','Can twelve objects be packed into groups containing zero objects?',['A group of zero uses none of the twelve objects.','No number of zero-sized groups accounts for twelve.','Division by zero is undefined. Zero objects shared among three groups is a different question.'],'Contrast a zero dividend and a zero divisor. The controls reject zero divisors. Do not use zero groups to justify a division or produce an inverse statement with a zero divisor.'),
 explore('facts'),practice('Your turn','facts',2401),practice('Show what you know','facts',2402)
 ];
 return [
 example('Packs, a donation, then sharing',E('packs-share',{groups:6,size:8,give:12,children:4}),'bar','Use a fresh model after each result: 48 stickers in packs, 36 after giving away twelve, then nine stickers per child. Keep the intermediate units as stickers rather than relabelling them as children.'),
 example('Recover the number of packs',E('reverse-packs',{size:6,given:12,left:36}),'bar','First recover the total items by adding back the donated pencils. Only then divide by the number in a pack. The answer counts packs, while the first result counts pencils.'),
 example('Times as many, then combine',E('times-compare',{leo:7,times:3,give:5}),'bar','Distinguish three times as many from three more. Redraw the combined amount before modelling the donation. Keep Leo’s original seven in view until it has been included.'),
 example('Plan transport for everyone',E('trip',{classes:3,pupils:18,adults:7,seats:16}),'bar','This problem has four calculations. Count pupils, include adults, find full buses and those still waiting, then allow an extra bus. Carry intermediate quantities with their changing units: pupils, people and buses.'),
 practice('Your turn','problems',2501),practice('Show what you know','problems',2502)
 ];
}
function presets(mode){if(mode==='division')return [E('sharing',{total:12,groups:3,unit:'stickers',groupUnit:'children'}),E('grouping',{total:12,size:3,unit:'stickers',groupUnit:'bags'}),E('sharing',{total:20,groups:5,unit:'pencils',groupUnit:'children'}),E('grouping',{total:24,size:6,unit:'beads',groupUnit:'bags'})];if(mode==='facts')return [E('grouping',{total:17,size:4,unit:'beads',groupUnit:'bags'}),E('sharing',{total:17,groups:4,unit:'stickers',groupUnit:'children'}),E('buses',{people:17,seats:4}),E('multiply',{groups:0,size:5})];return [];}
root.KaizenMultiplicationSeries={routes,titles,keyIdeas,build,presets};
})(window);
