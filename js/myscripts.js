// Function to load profil from json
$(document).ready(function () {
	$.getJSON("jsons/profil.json", function (data) {
		$("#myname").append(data.name);
		$("#mytitle").append(data.title);
		$("#img-profil").attr("src", data.image);
		$("#abstract").append(data.abstract);
		for (var i = 0; i < data.keywords.length; i++) {
			if (i < data.keywords.length - 1) {
				$("#keywords").append(data.keywords[i] + ', ');
			} else {
				$("#keywords").append(data.keywords[i] + '.');
			}
		}
		$("#address").append(data.contact.employer + '<br>' + data.contact.street + '<br>' + data.contact.city + '<br>');
		$("#email").append(data.contact.email);
		$("#phone").append(data.contact.phone);
		// External links if exist
		var idstring;
		$.each(data.links, function (key, val) {
			idstring = '#' + key;
			$(idstring + ' a').attr("href", val);
			$(idstring).show();
		});
	});
});

// Function to load news from json
$(document).ready(function () {
	$.getJSON("jsons/news.json", function (data) {
		var numToshow = 5;
		var newsdict = data.news;
		for (var i = 0; i < newsdict.length; i++) {
			if (i < numToshow) {
				$("#list-news").append("<li style=\"display: list-item;\"><B>" + newsdict[i].date + ":</B> " + newsdict[i].content + "</li>");
			} else {
				$("#list-news").append("<li style=\"display: none;\"><B>" + newsdict[i].date + ":</B> " + newsdict[i].content + "</li>");
			}

		}

		// + or -
		size_li = $("#list-news li").length;
		x = numToshow;
		$('#see-more').click(function () {
			x = (x + 1 <= size_li) ? x + 5 : size_li;
			$('#list-news li:lt(' + x + ')').show();
		});
		$('#see-less').click(function () {
			x = (x - 5 < 0) ? 5 : x - 5;
			x = (x <= 5) ? 5 : x;
			$('#list-news li').not(':lt(' + x + ')').hide();
		});
	});
});



// Function to load bio from json
$(document).ready(function () {
	$.getJSON("jsons/bio.json", function (data) {
		// background
		// for (var i=0; i<data.background.length; i++){
		// 	employ_string='';
		// 	for (e=0; e<data.background[i].employer.length; e++){
		// 		if (e>0){
		// 			if (e==(data.background[i].employer.length-1)){
		// 				employ_string = employ_string + ' and ';
		// 			}else{
		// 				employ_string = employ_string + ', ';
		// 			}
		// 		}
		// 		employ_string = employ_string + '<a href="' + data.background[i].employer_links[e] + '" target="_blank"> ' + data.background[i].employer[e] + '</a>';
		// 	}
		// 	$("#background").append('<li><B>' + data.background[i].date + ':</B> ' + data.background[i].position + ' at ' + employ_string + '</li>');
		// }

		// education
		for (var i = 0; i < data.education.length; i++) {
			school_string = '';
			for (e = 0; e < data.education[i].school.length; e++) {
				if (e > 0) {
					if (e == (data.education[i].school.length - 1)) {
						school_string = school_string + ' and ';
					} else {
						school_string = school_string + ', ';
					}
				}
				school_string = school_string + '<a href="' + data.education[i].school_links[e] + '" target="_blank"> ' + data.education[i].school[e] + '</a>';
			}
			$("#education").append('<li><B>' + data.education[i].date + ':</B> ' + data.education[i].degree + ' at ' + school_string + '. ' + data.education[i].content + '</li>');
		}

		// responsabilities
		// for (var i=0; i<data.responsabilities.length; i++){
		// 	$("#responsabilities").append('<li><B>'+ data.responsabilities[i].date + ': </B>' + data.responsabilities[i].resp + '</li>');
		// }

		// sub-reviewer
		for (var i = 0; i < data.subreviewer.length; i++) {
			$("#sub-reviewer").append('<li>' + data.subreviewer[i] + '</li>');
		}

		

		// committee
		// for (var i=0; i<data.committee.length; i++){
		// 	$("#committee").append('<li>'+ data.committee[i] + '</li>');
		// }

		//skills
		for (var i = 0; i < data.skills.length; i++) {
			skill_string = ""
			for (var e = 0; e < data.skills[i].detailed_skill.length; e++) {
				if (e > 0) {
					if (e == data.skills[i].detailed_skill.length - 1) {
						skill_string = skill_string + ' and ';
					} else {
						skill_string = skill_string + ', ';
					}
				}
				if (data.skills[i].detailed_skill_link.length == 0) {
					skill_string = skill_string + data.skills[i].detailed_skill[e];
				}
				else {
					skill_string = skill_string + '<a href="' + data.skills[i].detailed_skill_link[e] + '">' + data.skills[i].detailed_skill[e] + '</a>';
				}
			}
			$("#skills").append('<li><B>' + data.skills[i].skill + '</B>: ' + skill_string + '</li>');
		}

		// experience
		for (var i = 0; i < data.experience.length; i++) {
			experience_place_string = "";
			for (var j = 0; j < data.experience[i].places.length; j++) {
				if (j > 0) {
					if (j == data.experience[i].places.length - 1) {
						experience_place_string = experience_place_string + ' and ';
					}
					else {
						experience_place_string = experience_place_string + ', ';
					}
				}
				experience_place_string = experience_place_string + '<a href="' + data.experience[i].places_links[j] + '">' + data.experience[i].places[j] + '</a>';
			}
			experience_supervisor_string = "";
			for (var j = 0; j < data.experience[i].supervisors.length; j++) {
				if (j > 0) {
					if (j == data.experience[i].supervisors.length - 1) {
						experience_supervisor_string = experience_supervisor_string + ' and ';
					}
					else {
						experience_supervisor_string = experience_supervisor_string + ', ';
					}
				}
				experience_supervisor_string = experience_supervisor_string + '<a href="' + data.experience[i].supervisors_links[j] + '">' + data.experience[i].supervisors[j] + '</a>';
			}
			$("#experience").append('<li><B>' + data.experience[i].date + '</B> <span>•</span> ' + 'A ' + data.experience[i].duration + ' ' + data.experience[i].type + ' at ' + experience_place_string + ' about ' + data.experience[i].about + '. Supervised by ' + experience_supervisor_string)
		}

		// responsibilities
		for (var i = 0; i < data.responsibilities.length; i++) {
			responsibility_place_string = "";
			
			responsibility_place_string = responsibility_place_string + "<B>" + data.responsibilities[i].date + "</B>: " + data.responsibilities[i].title + ' in the ' + data.responsibilities[i].place ;

			$("#responsibilities").append('<li>' + responsibility_place_string + '</li>');
		}
	});
});

// Function to load activities from json

$(document).ready(function () {
	$.getJSON("jsons/activities.json", function (data) {
		// certificates
		for (var i = 0; i < data.certificats.length; i++) {
			$("#certificats").append('<li>' + data.certificats[i].date + ' <span>•</span> ' + data.certificats[i].content)
		}

		// awards
		for (var i = 0; i < data.awards.length; i++) {
			$("#awards").append('<li>' + data.awards[i].date + ' <span>•</span> ' + data.awards[i].content)
		}
	});
});

// Function to load aeon activities from json

$(document).ready(function () {
	$.getJSON("jsons/aeon.json", function (data) {
		// maintainer
		for (var i = 0; i < data.maintainer.length; i++){
			$("#aeon-maintainer").append('<li>'+ data.maintainer[i].date + ' <span>•</span> ' + data.maintainer[i].content)
		}

		// mentor
		for (var i = 0; i < data.mentor.length; i++){
			$("#aeon-mentor").append('<li>'+ data.mentor[i].date + ' <span>•</span> ' + data.mentor[i].content)
		}

		// tutorial
		for (var i = 0; i < data.tutorial.length; i++){
			$("#aeon-tutorial").append('<li class=\"display: list-item;\" style=\"list-style: none; margin: 10px 0;\"><div id=\"wrapper\"><img src='+
				data.tutorial[i].source_image + ' class=\"center-img\">'+
				'<div class=\"center-txt\">'+
				data.tutorial[i].date+
				' <span>•</span> '+ 
				data.tutorial[i].content+
				'</div></div></li>')
		}
	});
});

// Function to load teaching from json
$(document).ready(function () {
	$.getJSON("jsons/teaching.json", function (data) {
		// institutions
		for (var i = 0; i < data.institutions.length; i++) {
			school_string = data.institutions[i].school;
			if (data.institutions[i].link != '') {
				school_string = '<a href="' + data.institutions[i].link + '" target="blank_">' + school_string + '</a>';
			}
			if (data.institutions[i].info != '') {
				school_string = school_string + ' (' + data.institutions[i].info + ')';
			}
			$("#institutions").append('<li><B>' + data.institutions[i].date + ':</B> ' + school_string + ', ' + data.institutions[i].department + '.</li>');
		}

		// courses
		for (var i = 0; i < data.courses.length; i++) {
			index_list = (i % 3) + 1;
			list_id = '#courses' + index_list;
			$(list_id).append('<li>' + data.courses[i] + '</li>');
		}
	});
});

// Function to load presentations from json
$(document).ready(function () {
	$.getJSON("jsons/presentations.json", function (data) {

		for (var i = 0; i < data.tutorial.length; i++) {
			$("#presentation-tutorial").append(
				'<li class=\"display: list-item;\" style=\"list-style: none; margin: 10px 0;\"><div id=\"wrapper\"><img src=' +
				data.tutorial[i].source_image + ' class=\"center-img\">' +
				'<div class=\"center-txt\">' + 'In <B>' +
				data.tutorial[i].date + '</B>, Myself and '+
				data.tutorial[i].co_presenters +
				' presented a tutorial on ' +
				'<a href=\"' + 
				data.tutorial[i].tutorial_website +
				'\">' +
				data.tutorial[i].tutorial_title +
				'</a>' +
				' at the '+
				'<a href=\"' + 
				data.tutorial[i].tutorial_conference_Website +
				'\">' +
				data.tutorial[i].tutorial_conference +
				'</a>.' +
				'In this tutorial I presented the part on ' +
				data.tutorial[i].sub_topic_presented +
				', the <a href=\"'+
				data.tutorial[i].sub_topic_presented_slides +
				'\">slides</a> and <a href=\"'+
				data.tutorial[i].sub_topic_presented_code +
				'\">notebook</a> are publicly available.'
			)
			$('#presentation-to-visitors').last().after('</li>');
		}

		for (var i = 0; i < data.visitors.length; i++) {
			$("#presentation-to-visitors").append(
				'<li class=\"display: list-item;\" style=\"list-style: none; margin: 10px 0;\"><div id=\"wrapper\"><img src=' + 
				data.visitors[i].image_source + ' class=\"center-img\">' +
				'<div class=\"center-txt\">' + 'In <B>' +
				data.visitors[i].date + '</B>, <a href=' + data.visitors[i].visitor_website +
				'>' + data.visitors[i].visitor + '</a>' +
				' from <a href=' + data.visitors[i].visitor_workplace_link + '>' +
				data.visitors[i].visitor_workplace + ', ' + data.visitors[i].visitor_workplace_city +
				' ' + data.visitors[i].visitor_workplace_country +
				'</a> came to Mulhouse FR, UHA IRIMAS to discuss about ' + data.visitors[i].topic + '. ' +
				data.visitors[i].content + '</div></div>')
			$('#presentation-to-visitors').last().after('</li>');

		}

		for (var i = 0; i < data.invited.length; i++) {
			$("#presentation-to-invited").append(
				'<li class=\"display: list-item;\" style=\"list-style: none; margin: 10px 0;\"><div id=\"wrapper\"><img src=' + 
				data.invited[i].image_source + ' class=\"center-img\">' +
				'<div class=\"center-txt\">' + 'In <B>' +
				data.invited[i].date + '</B>, <a href=' + data.invited[i].invited_by_website +
				'>' + data.invited[i].invited_by + '</a>' +
				' invited me to <a href=' + data.invited[i].invited_by_workplace_link + '>' +
				data.invited[i].invited_by_workplace + ', ' + data.invited[i].city +
				' ' + data.invited[i].country +
				'</a> for open discussion about ' + data.invited[i].topic + '. ' +
				data.invited[i].content + '</div></div>')
			$('#presentation-to-visitors').last().after('</li>');

		}

	});
});


// Function to load demos from json
$(document).ready(function () {
	$.getJSON("jsons/portfolio.json", function (data) {
		// for (var i=0; i<data.demos.length; i++){
		// 	$("#demos-content").append('<div"><h4 class="vertical-title-bar">' + data.demos[i].title + '</h4></div>');
		// 	$("#demos-content").append('<p class="text-justify">' + data.demos[i].description + '</p>');
		// 	div_demo = 'row_demo' + i;
		// 	$("#demos-content").append('<div id="' + div_demo + '" class="row justify-content-center align-items-center"></div');
		// 	$('#'+div_demo).append('<div class="col-md-5"><iframe loading="lazy" width="294" height="220" src="' + data.demos[i].video_src + '" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>');
		// 	if (data.demos[i].img_legend  != '') {
		// 		$('#'+div_demo).append('<div class="col-md-5"><img width="300rem" src="' + data.demos[i].img_legend + '"></div>');
		// 	}
		// 	$("#demos-content").append('<br><br>');
		// }
		for (var i = 0; i < data.projects.length; i++) {
			// if(i%2 == 0){
			// }
			$("#portfolio-content").append('<div><h4 class="vertical-title-bar subsections sec-title text-center">' + data.projects[i].title + '</h4>');
			$("#portfolio-content").append('<img src=' + data.projects[i].image_source + ' class="portfolio-image">');
			$('#portfolio-content').append('<a href=' + data.projects[i].link + '> [Project Link]</a>')
			$("#portfolio-content").append('<p class="text-justify">' + data.projects[i].description + '</p></div>');
		}
	});
});

// Function for smooth scroll on links
$(document).ready(function () {
	// Add smooth scrolling to all links
	$("a").on('click', function (event) {

		// Make sure this.hash has a value before overriding default behavior
		if (this.hash !== "") {
			// Prevent default anchor click behavior
			event.preventDefault();

			// Store hash
			var hash = this.hash;

			// Using jQuery's animate() method to add smooth page scroll
			// The optional number (800) specifies the number of milliseconds it takes to scroll to the specified area
			$('html, body').animate({
				scrollTop: $(hash).offset().top
			}, 800, function () {

				// Add hash (#) to URL when done scrolling (default click behavior)
				window.location.hash = hash;
			});
		} // End if
	});
});


// Function for load a highlited info if necessary
$(document).ready(function () {
	$.getJSON("jsons/highlight.json", function (data) {
		console.log(data.news.length);
		if (data.news.length > 0) {
			link_string = '';
			if (data.news[0].link != '') {
				link_string = ' <a href="' + data.news[0].link + '" target="blank_">' + data.news[0].link_text + '</a>'
			}
			$("#highlight_news").append('<div class="alert alert-success" role="alert"><B>' + data.news[0].date + ' - ' + data.news[0].title + ':</B> ' + data.news[0].description + '.' + link_string + '</div>');
		}
	});
});
