---
layout: publications
permalink: /publications/
title: Research and publications
description: Papers and patents by Jiaxuan Li on volcanoes, earthquakes, fiber-optic sensing and energy, grouped by topic.
nav: true
nav_order: 2
---

{% for topic in site.data.topics %}

<section class="group" id="{{ topic.id }}">
<h2>{{ topic.name }}</h2>
<div class="group-items">
{% assign wanted = topic.id %}
{% bibliography --group_by none --template paper --query @*[topic={{wanted}} && selected=true] %}
{% bibliography --group_by none --template paper --query @*[topic={{wanted}} && selected!=true] %}
</div>
</section>
{% endfor %}
