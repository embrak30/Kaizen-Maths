/* One prompt collection for the standalone board and ready-to-teach lessons. */
(function(root){
  'use strict';
  const prompts = [
      ["Reflection Station", "Write one thing you learned in today's maths lesson. Be specific."],
      ["Confidence Check", "Rate your understanding of today's topic from 1 to 5. Explain why you chose that number."],
      ["Question Corner", "What is one question you still have about today's maths lesson?"],
      ["Connection Central", "How does today's maths connect to something you learned before?"],
      ["Challenge Check", "What was the most challenging part of today's lesson? How did you work through it?"],
      ["Strategy Spotlight", "What strategy or method helped you the most during today's lesson?"],
      ["Summary Station", "In one sentence, summarize what today's maths lesson was about."],
      ["Traffic Light", "Green: I get it. Yellow: I am getting there. Red: I need help. Choose one and explain why."],
      ["Teaching Time", "How would you explain today's maths concept to a friend who was absent?"],
      ["Real World Ready", "Think of one way you might use today's maths outside of school."],
      ["Growth Mindset", "What mistake did you make today that helped you learn something new?"],
      ["Next Steps", "What do you want to learn next in maths? How does it connect to today?"],
      ["Effort Scale", "Rate your effort in today's lesson from 1 to 10. What could you do to improve it?"],
      ["Lightbulb Moment", "Describe a moment when something suddenly made sense to you today."],
      ["Help Needed", "What specific help do you need to better understand today's topic?"],
      ["Study Plan", "What will you do tonight to practise or review today's maths concept?"],
      ["Compare And Contrast", "How is today's topic similar to or different from something else we have learned?"],
      ["Key Vocabulary", "Write the most important maths word from today and define it in your own words."],
      ["Problem Solver", "Describe what you did when you got stuck on a problem today."],
      ["Most Valuable", "What was the most valuable part of today's lesson for your learning?"],
      ["Ready Or Not", "Do you feel ready to move on to the next topic? Explain your answer."],
      ["Goal Check", "Think about what you wanted to learn today. Did you achieve that goal?"],
      ["Maths Talk", "What maths vocabulary did you use correctly today? Give an example."],
      ["Pattern Detective", "What pattern or connection did you notice in today's work?"],
      ["Before And After", "How has your understanding changed from the beginning to the end of class?"],
      ["Curiosity Corner", "What made you most curious during today's maths lesson?"],
      ["Application Station", "When might someone in a specific job use what we learned today?"],
      ["Peer Helper", "What advice would you give to a classmate who is struggling with today's topic?"],
      ["Memory Maker", "What will help you remember this concept next week?"],
      ["Success Story", "Describe a moment when you felt successful in today's maths lesson."],
      ["Think Back", "What topic from earlier this year connects to what we learned today?"],
      ["Practice Focus", "What specific skill from today do you need to practise more?"],
      ["Explanation Station", "Explain today's main concept using simple words a younger student would understand."],
      ["Future Focus", "How do you think today's learning will help you in future maths classes?"],
      ["Mistake Manager", "What mistake do students commonly make with this topic? How can it be avoided?"],
      ["Speed Check", "Did today's lesson feel too fast, too slow, or just right? Explain."],
      ["Resource Review", "What resource was most useful today: notes, examples, discussion, or something else?"],
      ["Understanding Bridge", "What helped move your understanding from confusion to clarity today?"],
      ["Essential Question", "If you could ask the teacher one question right now, what would it be?"],
      ["Concept Web", "What are three things that connect to today's main concept?"],
      ["Progress Point", "How much closer are you to mastering this topic after today's lesson?"],
      ["Review Readiness", "What from today's lesson do you think will be important for our next test?"]
    ];
  function colour(index){
    const first=(index*37+190)%360;
    return 'linear-gradient(135deg,hsl('+first+' 78% 45%),hsl('+((first+58)%360)+' 82% 38%))';
  }
  root.KaizenExitTickets=Object.freeze({
    prompts:Object.freeze(prompts.map(prompt=>Object.freeze(prompt))),
    colour
  });
})(window);
