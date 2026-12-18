import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Badge, Box, Button, Group, Paper, Stack, Text, rem } from '@mantine/core';

// Local Imports
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import { IconWriting, IconReaderText } from '@/components/icon';
import FavoriteButton from './favoriteButton';
import If from '@/components/if';
import shared from '@/components/literatureListItem.module.css';
//-------------------------------------

// A writing has no description, page/chapter counts or series info, so its row needs much less
// height than a book's - overriding the shared card/cover sizing inline, where it reliably wins.
const ITEM_HEIGHT = rem(120);
const COVER_WIDTH = rem(120);

const WritingListItem = ({ libraryId, writing }) => {
    const { t } = useTranslation();
    const [imgError, setImgError] = useState(false);

    const icon = <IconWriting width={32} />;
    const link = `/libraries/${libraryId}/writings/${writing.id}`;
    const categories = writing.categories ?? [];

    return (
        <Paper withBorder radius="md" className={shared.item} style={{ height: ITEM_HEIGHT }}>
            <Group gap="md" wrap="nowrap" align="stretch" className={shared.row}>
                <div className={shared.cover} style={{ width: COVER_WIDTH }}>
                    <If condition={writing.links?.image && !imgError} elseChildren={<div className={shared.coverFallback}>{icon}</div>}>
                        <img src={writing?.links?.image} alt="" loading="lazy" onError={() => setImgError(true)} className={shared.coverImage} />
                    </If>
                </div>
                <Stack gap={6} py="md" style={{ flex: 1, minWidth: 0 }}>
                    <Group gap="xs" wrap="nowrap" justify="flex-start">
                        <Text component={Link} to={link} truncate="end" fw={700} size="lg" maw="85%">{writing.title}</Text>
                        <FavoriteButton article={writing} size={20} />
                    </Group>
                    <Stack gap={6} mt="auto">
                        <Box visibleFrom="sm"><AuthorsAvatar libraryId={libraryId} authors={writing?.authors} showNames /></Box>
                        <Box hiddenFrom="sm"><AuthorsAvatar libraryId={libraryId} authors={writing?.authors} /></Box>
                        <If condition={categories.length > 0}>
                            <Group gap={6} wrap="wrap">
                                {categories.map((category) => (
                                    <Badge key={category.id} component={Link}
                                        to={`/libraries/${libraryId}/explore/writings?category=${category.id}`}
                                        variant="light" color="gray" size="sm" style={{ cursor: 'pointer' }}>
                                        {category.name}
                                    </Badge>
                                ))}
                            </Group>
                        </If>
                    </Stack>
                </Stack>
                <Button component={Link} to={link} variant="light" size="compact-md" visibleFrom="xs" ms="md" me="xl"
                    style={{ alignSelf: 'center' }}
                    leftSection={<IconReaderText height={16} />}>
                    {t('literature.read')}
                </Button>
            </Group>
        </Paper>
    );
};

WritingListItem.propTypes = {
    libraryId: PropTypes.string,
    writing: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        authors: PropTypes.array,
        categories: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
            name: PropTypes.string,
        })),
        links: PropTypes.shape({
            image: PropTypes.string,
        })
    })
}

export default WritingListItem;
