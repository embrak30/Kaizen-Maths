(function(root){
'use strict';
const A=root.KaizenAdditiveModel;
const routes=['addition-joining-lesson','subtraction-taking-away-lesson','addition-subtraction-missing-lesson','addition-subtraction-regrouping-lesson','addition-subtraction-problems-lesson'];
const titles=['Joining and counting on','Taking away and counting back','Differences and missing amounts','Exchanging tens and ones','Multi-step bar-model problems'];
const keyIdeas=[
 'Addition combines parts into a whole. Count on from an amount you already know.',
 'Subtraction can describe taking away. Check a subtraction by adding the remaining and removed parts.',
 'Subtraction can find a difference or a missing part. The story decides what the numbers mean.',
 'Ten ones have the same value as one ten. Exchanging changes the grouping, not the amount.',
 'Draw a model for the unknown amount. After a calculation, use its result in a new bar for the next relationship.'
];
function build(level){
 const example=(name,q,view='bar',note='')=>({name,title:name,lead:q.prompt,q,view,steps:view==='regroup'?8:view==='count-on'||view==='count-back'?q.stages[0].b+3:7*q.stages.length,note:note||'Read the complete problem first and invite an individual representation. Reveal the whole bar before partitions, then known quantities, question marks, a calculation and its result. Ask what every label represents. Keep each result for the next stage; do not identify an operation solely by a keyword.'});
 const thought=(name,title,question,replies,note)=>({name,title,lead:question,thought:replies,steps:replies.length,note});
 const practice=(name,mode,seed)=>({name,title:name,lead:'Work on paper. Use a drawing or bar to explain your reasoning.',practice:mode,seed,steps:0,note:'Offer one problem at a time. Allow a response before showing a model. Each question has a full slow model sequence; fresh questions and restoration of the planned set remain in this lesson. Discuss why a calculation fits the story, and allow another valid method.'});
 const explorer=(mode)=>({name:'Explore your own example',title:'What changes? What stays the same?',lead:'Choose the quantities. Explain each step.',explorer:mode,steps:0,note:'Choose bounded values for an addition or subtraction. A new choice resets the model before any reveal. Use the same small steps as the teaching example. Do not compare the lengths of models that use different scales.'});
 const E=A.make;
 if(level===1)return [
 example('Two parts, one whole',E('join',{a:5,b:3,unit:'children',prompt:'Five children are on a bus. Three more get on. How many children are on the bus now?'}),'counters','Identify the five already there before the three join. Colours distinguish the original and arriving counters, but labels state their roles too. The counter primitives are shared with Primary Maths Manipulatives.'),
 example('Count on from what you know',E('join',{a:6,b:4,unit:'shells',prompt:'A tray has six shells. Four more are added. How could you find the total without recounting the first six?'}),'count-on','Keep six as a known group. Each click adds exactly one counter and one counting number: 7, 8, 9, 10. Only then reveal the full addition statement. Accept count-all as a valid starting method and discuss why counting on can be more efficient.'),
 example('From counters to a bar',E('join',{a:8,b:5,unit:'pencils',prompt:'Eight red pencils and five green pencils are in a box. How many pencils are in the box?'})),
 thought('Same whole, different order','Does the order of the parts change the whole?','Would 5 + 3 and 3 + 5 describe the same total?',['Both combine the same two parts.','5 + 3 = 8 and 3 + 5 = 8.','The order changes; the total does not.'],'Invite a different example and an explanation. This property applies to addition; do not imply that reversing subtraction has the same effect.'),
 explorer('join'),practice('Your turn','join',1101),practice('Show what you know','join',1102)
 ];
 if(level===2)return [
 example('Take away from a whole',E('take',{a:9,b:4,unit:'apples',prompt:'Nine apples are in a basket. Four are taken out. How many apples remain?'}),'counters','The original nine remain visible; removed counters move and are crossed. Distinguish the remaining amount from the number removed. The total starting collection is conserved as removed plus remaining.'),
 example('Count back one at a time',E('take',{a:12,b:3,unit:'children',prompt:'Twelve children are on a bus. Three get off. What is the new number of children?'}),'count-back','Each click removes one counter. Count 11, 10, 9 after removal, not 12, 11, 10. The starting number is not the first subtraction step.'),
 example('Show the missing part',E('take',{a:15,b:6,unit:'rolls',prompt:'A baker has fifteen rolls and sells six. How many rolls remain?'})),
 thought('Check the subtraction','Which subtraction matches the story?','A bag has ten marbles. Three are removed. A pupil writes 10 − 7 = 3. Is that the calculation for the number left?',['Seven remain. Three were removed.','10 − 3 = 7 answers the question.','The other statement is true, but finds the removed part instead.'],'Distinguish a false calculation from a true calculation that answers a different question. Invite learners to label each amount.'),
 explorer('take'),practice('Your turn','take',1201),practice('Show what you know','take',1202)
 ];
 if(level===3)return [
 example('Compare two amounts',E('difference',{a:14,b:9,unit:'beads',prompt:'Ava has fourteen beads. Leo has nine. How many more beads does Ava have?'})),
 example('Find a missing part',E('missing',{a:17,b:8})),
 example('Recover the start',E('start',{a:18,b:7})),
 thought('More does not always mean add','Should we add because the story says “more”?','Mia has sixteen stickers. That is six more than Noah. How many stickers does Noah have?',['Mia’s amount contains Noah’s amount and six extra.','Noah’s amount is the missing part of sixteen.','16 − 6 = 10. Noah has ten stickers.'],'Draw a full sixteen bar, split an extra-six part, then mark the remaining part unknown. Invite a reason before offering subtraction; challenge keyword matching.'),
 explorer('parts'),practice('Your turn','parts',1301),practice('Show what you know','parts',1302)
 ];
 if(level===4)return [
 example('Addition across a ten',E('regroup-add',{a:38,b:27}),'regroup','First identify both amounts. Combine eight and seven ones, select ten, line them up and join them into one ten. Carry the value of one ten, not a separate unexplained digit. Read six tens and five ones before the final vertical calculation.'),
 example('Subtraction across a ten',E('regroup-subtract',{a:52,b:27}),'regroup','Two ones cannot supply seven ones. Unbundle one of the five tens: four tens and twelve ones still have value 52. Remove seven ones and two tens separately. Check by recombining 25 and 27.'),
 thought('Check an exchange','Has the amount changed?','A pupil says 52 becomes 42 when a ten is exchanged for ones. What has been missed?',['The exchanged ten is still present as ten ones.','4 tens and 12 ones still make 52.','An exchange changes the grouping, not the amount.'],'Show the ten individual unit squares. Ask the learner to account for every unit before using a written algorithm.'),
 explorer('regroup'),practice('Your turn','regroup',1401),practice('Show what you know','regroup',1402)
 ];
 return [
 example('Compare, combine, then remove',E('compare-combine',{a:18,d:7,t:9}),'bar','Three different relationships need three separate models. Find Sam’s amount, make a new combined-whole bar, then redraw that known whole with the class donation removed. Keep each intermediate value visible in the result strip.'),
 example('Work backwards through changes',E('reverse',{received:17,used:28,final:36}),'bar','Work backwards from the final amount. First restore the books lent, then undo the delivery. Keep chronological events separate from calculation order; inverse operations follow the model, not keywords.'),
 example('A transfer changes two amounts',E('transfer',{a:46,b:14,t:8}),'bar','After a transfer, redraw both amounts separately before comparing. The overall total is conserved, but the difference changes by twice the transferred amount. Invite this shortcut only after learners understand both new amounts.'),
 example('Find a gap to a target',E('target',{a:18,b:15,extra:12,target:80}),'bar','Use one bar for the first team, a new part-whole bar for the second team, and a final target bar. Do not add all numbers in the text without deciding what each represents.'),
 practice('Your turn','problems',1501),practice('Show what you know','problems',1502)
 ];
}
root.KaizenAddSubtractSeries={routes,titles,keyIdeas,build};
})(window);
