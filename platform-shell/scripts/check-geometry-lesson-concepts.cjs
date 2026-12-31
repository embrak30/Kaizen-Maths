/* Geometry opening regression uses the same live player checks as all other lesson families. */
process.env.KAIZEN_LESSON_FILTER=['scale-drawings-lesson','similar-lengths-lesson','similar-area-lesson','similar-volume-lesson','similarity-problems-lesson','translation-lesson','reflection-lesson','rotation-lesson','enlargement-lesson','combined-transformations-lesson'].join(',');
require('./check-lesson-openings.cjs');
